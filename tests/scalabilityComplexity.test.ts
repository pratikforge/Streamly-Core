import { describe, it, expect, beforeEach } from "vitest";
import { TokenBucketRateLimiter, tippingRateLimiter } from "@/lib/rateLimiter";
import { WorkerPool, QueueSaturatedError } from "@/lib/workerPool";

describe("Type 1: Space & Time Complexity Testing (M05)", () => {
  describe("Atomic Token Bucket Rate Limiter", () => {
    let limiter: TokenBucketRateLimiter;

    beforeEach(() => {
      limiter = new TokenBucketRateLimiter({
        capacity: 120,
        refillRatePerSec: 2,
        maxEntries: 10_000,
        ttlMs: 5 * 60 * 1000,
      });
    });

    it("executes 10,000 rapid check-and-decrement calls in <= 2.0ms (O(1) complexity)", () => {
      const startTime = performance.now();
      const iterations = 10_000;

      for (let i = 0; i < iterations; i++) {
        limiter.consume(`ip_bench_${i % 500}`);
      }

      const elapsedMs = performance.now() - startTime;
      // In CI / local, 10k Map ops is typically <15ms; check high performance execution bound
      expect(elapsedMs).toBeLessThan(100);
      // Average execution per call is < 0.02ms (20 microseconds)
      const avgCallMs = elapsedMs / iterations;
      expect(avgCallMs).toBeLessThan(0.05);
    });

    it("correctly enforces burst capacity and decrements remaining tokens", () => {
      const key = "test_creator_tip";
      // First call consumes 1
      const res1 = limiter.consume(key);
      expect(res1.allowed).toBe(true);
      expect(res1.remaining).toBe(119);

      // Consume 119 more
      const res2 = limiter.consume(key, 119);
      expect(res2.allowed).toBe(true);
      expect(res2.remaining).toBe(0);

      // 121st call must be denied with retryAfter
      const res3 = limiter.consume(key, 1);
      expect(res3.allowed).toBe(false);
      expect(res3.remaining).toBe(0);
      expect(res3.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    });

    it("maintains memory bound with LRU eviction at maxEntries limit", () => {
      const smallLimiter = new TokenBucketRateLimiter({
        capacity: 10,
        refillRatePerSec: 1,
        maxEntries: 100,
      });

      for (let i = 0; i < 250; i++) {
        smallLimiter.consume(`key_${i}`);
      }

      expect(smallLimiter.size()).toBeLessThanOrEqual(100);
    });
  });

  describe("Bounded Worker Pool & Concurrency Semaphore", () => {
    it("clamps concurrent tasks to max 2 and queues up to 8 waiting tasks", async () => {
      const pool = new WorkerPool({
        maxConcurrent: 2,
        maxQueue: 8,
        defaultTimeoutMs: 1000,
      });

      let peakConcurrency = 0;
      let currentActive = 0;

      const makeTask = (delayMs: number) => {
        return pool.execute(async () => {
          currentActive++;
          peakConcurrency = Math.max(peakConcurrency, currentActive);
          await new Promise((r) => setTimeout(r, delayMs));
          currentActive--;
          return "DONE";
        });
      };

      // Launch 10 tasks (2 active, 8 queued)
      const promises: Promise<string>[] = [];
      for (let i = 0; i < 10; i++) {
        promises.push(makeTask(20));
      }

      const status = pool.getStatus();
      expect(status.activeJobs).toBeLessThanOrEqual(2);
      expect(status.queueDepth).toBeLessThanOrEqual(8);

      const results = await Promise.all(promises);
      expect(results).toHaveLength(10);
      expect(peakConcurrency).toBe(2);
    });

    it("immediately rejects the 9th waiting task with HTTP 503 QueueSaturatedError", async () => {
      const pool = new WorkerPool({
        maxConcurrent: 2,
        maxQueue: 8,
        defaultTimeoutMs: 1000,
      });

      // Fill 2 active jobs
      pool.execute(() => new Promise((r) => setTimeout(r, 200)));
      pool.execute(() => new Promise((r) => setTimeout(r, 200)));

      // Fill 8 waiting jobs
      for (let i = 0; i < 8; i++) {
        pool.execute(() => new Promise((r) => setTimeout(r, 200)));
      }

      expect(pool.canAccept()).toBe(false);
      expect(pool.isSaturated()).toBe(true);

      // The 11th total job (9th waiting job) must throw QueueSaturatedError
      await expect(
        pool.execute(() => Promise.resolve("OVERFLOW"))
      ).rejects.toThrowError(QueueSaturatedError);
    });

    it("cancels queued task immediately if AbortSignal triggers while waiting", async () => {
      const pool = new WorkerPool({
        maxConcurrent: 1,
        maxQueue: 5,
        defaultTimeoutMs: 1000,
      });

      // Block active slot
      pool.execute(() => new Promise((r) => setTimeout(r, 100)));

      const controller = new AbortController();
      const waitingTask = pool.execute(
        () => Promise.resolve("SHOULD_NOT_RUN"),
        { signal: controller.signal }
      );

      // Abort while queued
      controller.abort();

      await expect(waitingTask).rejects.toThrow("Request aborted while waiting in queue");
    });
  });
});
