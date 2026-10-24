/**
 * Streamly Bounded Worker Pool & FFmpeg Process Supervisor
 * 
 * Provides:
 * 1. Bounded concurrency Semaphore (max 2 active FFmpeg jobs, max 8 waiting jobs)
 * 2. Instant HTTP 503 shedding (Retry-After: 5) when queue exceeds capacity
 * 3. 2-phase process supervisor: SIGTERM + 3s grace -> SIGKILL / Windows taskkill
 * 4. AbortSignal integration: instant cancellation when client aborts request
 * 5. Automated CPU / thread clamping (-threads 2, -preset veryfast, -nostdin)
 */

import { spawn, ChildProcess, exec } from "child_process";

export interface WorkerPoolConfig {
  maxConcurrent?: number;
  maxQueue?: number;
  defaultTimeoutMs?: number;
  gracePeriodMs?: number;
}

export interface WorkerContext {
  signal: AbortSignal;
  registerProcess: (proc: ChildProcess) => void;
}

export class QueueSaturatedError extends Error {
  public status: number = 503;
  public retryAfter: number = 5;
  public code: string = "QUEUE_SATURATED";

  constructor(message = "Video processing worker queue is saturated. Please retry shortly.") {
    super(message);
    this.name = "QueueSaturatedError";
  }
}

interface QueuedTask<T> {
  id: string;
  task: (context: WorkerContext) => Promise<T>;
  options?: { signal?: AbortSignal; timeoutMs?: number };
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: any) => void;
}

export class WorkerPool {
  private readonly maxConcurrent: number;
  private readonly maxQueue: number;
  private readonly defaultTimeoutMs: number;
  private readonly gracePeriodMs: number;

  private activeJobs: number = 0;
  private waitingQueue: QueuedTask<any>[] = [];
  private isShuttingDown: boolean = false;

  constructor(config: WorkerPoolConfig = {}) {
    this.maxConcurrent = config.maxConcurrent ?? 2;
    this.maxQueue = config.maxQueue ?? 8;
    this.defaultTimeoutMs = config.defaultTimeoutMs ?? 25_000; // 25s timeout
    this.gracePeriodMs = config.gracePeriodMs ?? 3_000; // 3s grace before SIGKILL
  }

  /**
   * Returns true if the worker pool can accept new jobs (waiting queue not full).
   */
  public canAccept(): boolean {
    return !this.isShuttingDown && this.waitingQueue.length < this.maxQueue;
  }

  /**
   * Returns true if queue depth >= maxQueue.
   */
  public isSaturated(): boolean {
    return this.waitingQueue.length >= this.maxQueue;
  }

  /**
   * Current telemetry status.
   */
  public getStatus() {
    return {
      activeJobs: this.activeJobs,
      queueDepth: this.waitingQueue.length,
      maxConcurrent: this.maxConcurrent,
      maxQueue: this.maxQueue,
      canAccept: this.canAccept(),
    };
  }

  /**
   * Executes a task within the bounded worker pool.
   * If the queue is saturated, immediately throws QueueSaturatedError (HTTP 503).
   */
  public async execute<T>(
    task: (context: WorkerContext) => Promise<T>,
    options?: { signal?: AbortSignal; timeoutMs?: number }
  ): Promise<T> {
    if (options?.signal?.aborted) {
      throw new Error("Aborted before execution");
    }

    if (this.isShuttingDown) {
      throw new QueueSaturatedError("Worker pool is shutting down");
    }

    // If concurrency is available and queue is empty, execute immediately
    if (this.activeJobs < this.maxConcurrent) {
      return this.runTask(task, options);
    }

    // Check queue capacity
    if (this.waitingQueue.length >= this.maxQueue) {
      throw new QueueSaturatedError(
        `Worker queue saturated (depth ${this.waitingQueue.length}/${this.maxQueue}). Shedding load.`
      );
    }

    // Enqueue
    return new Promise<T>((resolve, reject) => {
      const taskId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const queuedItem: QueuedTask<T> = {
        id: taskId,
        task,
        options,
        resolve,
        reject,
      };

      if (options?.signal) {
        const onAbort = () => {
          const index = this.waitingQueue.findIndex((q) => q.id === taskId);
          if (index !== -1) {
            this.waitingQueue.splice(index, 1);
            reject(new Error("Request aborted while waiting in queue"));
          }
        };
        options.signal.addEventListener("abort", onAbort, { once: true });
      }

      this.waitingQueue.push(queuedItem);
    });
  }

  private async runTask<T>(
    task: (context: WorkerContext) => Promise<T>,
    options?: { signal?: AbortSignal; timeoutMs?: number }
  ): Promise<T> {
    this.activeJobs++;
    let childProc: ChildProcess | null = null;
    let isFinished = false;
    let graceTimer: NodeJS.Timeout | null = null;

    const controller = new AbortController();
    const taskSignal = controller.signal;

    const killChildProcess = (reason: string) => {
      if (!childProc || isFinished || childProc.exitCode !== null) return;
      const pid = childProc.pid;
      if (!pid) return;

      console.warn(`[WorkerPool] Terminating child process ${pid} (reason: ${reason})`);

      // Phase 1: SIGTERM
      try {
        childProc.kill("SIGTERM");
      } catch {
        // Ignored
      }

      // Phase 2: Escalation to SIGKILL / Windows taskkill after grace period
      graceTimer = setTimeout(() => {
        if (!isFinished && childProc && childProc.exitCode === null) {
          console.warn(`[WorkerPool] Escalating to SIGKILL for PID ${pid}`);
          if (process.platform === "win32") {
            exec(`taskkill /F /T /PID ${pid}`, () => {});
          } else {
            try {
              childProc.kill("SIGKILL");
            } catch {
              // Ignored
            }
          }
        }
      }, this.gracePeriodMs);
    };

    // Client abort hook
    if (options?.signal) {
      if (options.signal.aborted) {
        controller.abort();
      } else {
        options.signal.addEventListener(
          "abort",
          () => {
            controller.abort();
            killChildProcess("Client disconnected");
          },
          { once: true }
        );
      }
    }

    // Timeout hook
    const timeoutMs = options?.timeoutMs ?? this.defaultTimeoutMs;
    const timeoutTimer = setTimeout(() => {
      controller.abort();
      killChildProcess(`Execution timeout exceeded (${timeoutMs}ms)`);
    }, timeoutMs);

    const context: WorkerContext = {
      signal: taskSignal,
      registerProcess: (proc: ChildProcess) => {
        childProc = proc;
        if (taskSignal.aborted) {
          killChildProcess("Aborted before process registration");
        }
      },
    };

    try {
      return await task(context);
    } finally {
      isFinished = true;
      clearTimeout(timeoutTimer);
      if (graceTimer) clearTimeout(graceTimer);
      this.activeJobs--;
      this.dispatchNext();
    }
  }

  private dispatchNext(): void {
    if (this.waitingQueue.length > 0 && this.activeJobs < this.maxConcurrent) {
      const nextItem = this.waitingQueue.shift();
      if (nextItem) {
        this.runTask(nextItem.task, nextItem.options)
          .then(nextItem.resolve)
          .catch(nextItem.reject);
      }
    }
  }

  /**
   * Spawns an FFmpeg process with CPU/thread clamping and supervisor monitoring.
   */
  public async spawnFFmpeg(
    args: string[],
    options?: { signal?: AbortSignal; timeoutMs?: number; cwd?: string }
  ): Promise<{ stdout: string; stderr: string }> {
    return this.execute(async (context) => {
      const enforcedArgs = [...args];

      // Enforce -nostdin
      if (!enforcedArgs.includes("-nostdin")) {
        enforcedArgs.unshift("-nostdin");
      }

      // Enforce -threads 2
      if (!enforcedArgs.includes("-threads")) {
        enforcedArgs.push("-threads", "2");
      }

      // Enforce -preset veryfast if libx264 is used and preset not specified
      if (enforcedArgs.includes("libx264") && !enforcedArgs.includes("-preset")) {
        enforcedArgs.push("-preset", "veryfast");
      }

      return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
        const proc = spawn("ffmpeg", enforcedArgs, {
          cwd: options?.cwd,
          windowsHide: true,
        });

        context.registerProcess(proc);

        let stdout = "";
        let stderr = "";

        proc.stdout?.on("data", (chunk) => {
          stdout += chunk.toString();
        });

        proc.stderr?.on("data", (chunk) => {
          stderr += chunk.toString();
        });

        proc.on("error", (err) => {
          reject(err);
        });

        proc.on("close", (code) => {
          if (context.signal.aborted) {
            reject(new Error("FFmpeg execution aborted"));
          } else if (code === 0) {
            resolve({ stdout, stderr });
          } else {
            reject(new Error(`FFmpeg exited with code ${code}: ${stderr.slice(-300)}`));
          }
        });
      });
    }, options);
  }
}

export const workerPool = new WorkerPool({
  maxConcurrent: 2,
  maxQueue: 8,
  defaultTimeoutMs: 25_000,
  gracePeriodMs: 3_000,
});
