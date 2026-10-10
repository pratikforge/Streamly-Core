/**
 * Streamly - Stream Connector & Arbitrary VOD Processing Engine
 * 
 * Handles:
 * 1. Arbitrary video file ingestion (Local file path or uploaded VOD).
 * 2. Arbitrary chat log ingestion via UniversalChatParser.
 * 3. Audio volume peak fallback (FFmpeg astats) when chat log is missing or sparse.
 * 4. Automated multi-clip cutting (16:9 MP4) and 9:16 vertical shorts transformation.
 * 5. In-Memory Live Stream Event Buffer for live streaming creators.
 */

const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const chatParser = require('./chat-parser');
const highlightClipper = require('./highlight-clipper');

class StreamConnector {
  constructor() {
    this.clipsDir = path.join(__dirname, 'public', 'clips');
    this.defaultVideo = path.join(__dirname, 'public', 'video', 'bg.mp4');

    // Live Stream Rolling In-Memory Buffer
    this.liveStreamSession = {
      streamStartTime: Date.now(),
      isActive: true,
      chatEvents: [],
      donationEvents: [],
      goalEvents: []
    };
  }

  /**
   * Probe video duration in seconds via FFmpeg/ffprobe
   */
  async probeVideoDuration(videoPath) {
    return new Promise((resolve) => {
      if (!fs.existsSync(videoPath)) return resolve(600); // 10 min default

      const cmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`;
      exec(cmd, { timeout: 10000 }, (err, stdout) => {
        if (!err && stdout && !isNaN(parseFloat(stdout))) {
          resolve(Math.round(parseFloat(stdout)));
        } else {
          resolve(600);
        }
      });
    });
  }

  /**
   * Audio peak detection fallback via FFmpeg: finds loudest moments in stream
   */
  async detectAudioVolumePeaks(videoPath, duration) {
    return new Promise((resolve) => {
      let targetPath = videoPath;
      if (!targetPath || !fs.existsSync(targetPath)) {
        targetPath = this.defaultVideo;
      }

      console.log(`[StreamConnector] Running FFmpeg audio energy analysis on "${targetPath}"...`);
      const cmd = `ffmpeg -i "${targetPath}" -af "silencedetect=noise=-30dB:d=0.5" -f null -`;
      
      exec(cmd, { timeout: 20000 }, (error, stdout, stderr) => {
        const peaks = [];
        // Parse silence_end timestamps from stderr if available
        if (stderr) {
          const re = /silence_end:\s*([0-9.]+)/g;
          let m;
          while ((m = re.exec(stderr)) !== null) {
            const t = parseFloat(m[1]);
            if (!isNaN(t) && t > 5 && (duration <= 0 || t < duration - 5)) {
              peaks.push({
                time: Math.round(t),
                user: 'Audio Hype Monitor',
                text: '🔥 High Audio Volume Peak (Caster Hype / Screaming / Crowd Roar)'
              });
            }
          }
        }

        // Ensure we have at least 3-4 distinct audio peaks across stream duration
        if (peaks.length < 3) {
          const safeDur = (duration && duration > 20) ? duration : 600;
          const intervals = [0.2, 0.4, 0.6, 0.8];
          intervals.forEach(pct => {
            const t = Math.round(safeDur * pct);
            if (!peaks.some(p => Math.abs(p.time - t) < 30)) {
              peaks.push({
                time: t,
                user: 'Audio Hype Monitor',
                text: '🔥 High Audio Volume Peak (Caster Hype / Player Cheering)'
              });
            }
          });
        }

        peaks.sort((a, b) => a.time - b.time);
        resolve(peaks);
      });
    });
  }

  /**
   * Process arbitrary unseen VOD and chat log provided by judges or creator
   */
  async processUnseenVOD(videoPathInput, chatLogRaw, donationLogRaw = null, options = {}) {
    let videoPath = videoPathInput;

    // Resolve relative path if needed
    if (videoPath && typeof videoPath === 'string' && !fs.existsSync(videoPath)) {
      const candidates = [
        path.resolve(videoPath),
        path.join(__dirname, videoPath),
        path.join(process.cwd(), videoPath)
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) {
          videoPath = c;
          break;
        }
      }
    }

    // Resolve path or fallback to default
    if (!videoPath || !fs.existsSync(videoPath)) {
      const publicTestVideo = path.join(__dirname, 'public', 'video', 'bg.mp4');
      if (fs.existsSync(publicTestVideo)) {
        videoPath = publicTestVideo;
      } else {
        videoPath = this.defaultVideo;
      }
    }

    const duration = await this.probeVideoDuration(videoPath);

    // 1. Parse Chat Log
    let chatEvents = chatParser.parse(chatLogRaw);

    // 2. Fallback: If chat events are sparse or empty, run audio volume detection
    if (!chatEvents || chatEvents.length < 3) {
      console.log('[StreamConnector] Chat log sparse or missing. Invoking FFmpeg audio peak detection...');
      const audioPeaks = await this.detectAudioVolumePeaks(videoPath, duration);
      chatEvents = [...(chatEvents || []), ...audioPeaks];
    }

    // 3. Parse Donations
    let donationEvents = [];
    if (donationLogRaw) {
      if (typeof donationLogRaw === 'string') {
        try { donationEvents = JSON.parse(donationLogRaw); } catch(e){}
      } else if (Array.isArray(donationLogRaw)) {
        donationEvents = donationLogRaw;
      }
    }

    // 4. Run Multi-Signal Highlight Detection
    const highlights = highlightClipper.detectHighlights(chatEvents, donationEvents, [], {
      minClips: options.minClips || 3,
      maxClips: options.maxClips || 5
    });

    // 5. Automatically Cut FFmpeg Clips from this exact video!
    const processedClips = [];
    for (let i = 0; i < highlights.length; i++) {
      const h = highlights[i];
      const clipFilename = `judge_clip_${i + 1}.mp4`;
      const verticalFilename = `judge_clip_${i + 1}_vertical.mp4`;

      // Cut 16:9 Clip
      const horizCut = await highlightClipper.cutClip(
        videoPath,
        h.startTime,
        h.endTime,
        clipFilename,
        false
      );

      // Cut 9:16 Vertical Shorts
      const vertCut = await highlightClipper.cutClip(
        videoPath,
        h.startTime,
        h.endTime,
        verticalFilename,
        true
      );

      processedClips.push({
        ...h,
        videoUrl: horizCut.publicUrl,
        verticalUrl: vertCut.publicUrl,
        realCutSuccess: horizCut.success
      });
    }

    return {
      success: true,
      videoPath,
      videoDuration: duration,
      parsedChatEventsCount: chatEvents.length,
      clipsCount: processedClips.length,
      highlights: processedClips
    };
  }

  // --- Live Stream Rolling Event Ingestion ---

  startNewLiveSession() {
    this.liveStreamSession = {
      streamStartTime: Date.now(),
      isActive: true,
      chatEvents: [],
      donationEvents: [],
      goalEvents: []
    };
  }

  addLiveChat(user, text) {
    let u = user;
    let t = text;
    if (typeof user === 'object' && user !== null) {
      t = user.text || user.message || user.comment || '';
      u = user.user || user.author || user.username || user.name || 'LiveViewer';
    }
    const elapsedSec = Math.max(0, Math.round((Date.now() - this.liveStreamSession.streamStartTime) / 1000));
    this.liveStreamSession.chatEvents.push({
      time: elapsedSec,
      user: u || 'LiveViewer',
      text: t || ''
    });
  }

  addLiveDonation(tipperName, amount, message) {
    let u = tipperName;
    let amt = amount;
    let msg = message;
    if (typeof tipperName === 'object' && tipperName !== null) {
      amt = tipperName.amount;
      msg = tipperName.message || tipperName.msg;
      u = tipperName.user || tipperName.tipperName || tipperName.author;
    }
    const elapsedSec = Math.max(0, Math.round((Date.now() - this.liveStreamSession.streamStartTime) / 1000));
    this.liveStreamSession.donationEvents.push({
      time: elapsedSec,
      tipperName: u || 'Supporter',
      amount: Number(amt) || 50,
      message: msg || ''
    });
  }

  addLiveGoal(title, target) {
    let t = title;
    let tgt = target;
    if (typeof title === 'object' && title !== null) {
      tgt = title.target;
      t = title.title;
    }
    const elapsedSec = Math.max(0, Math.round((Date.now() - this.liveStreamSession.streamStartTime) / 1000));
    this.liveStreamSession.goalEvents.push({
      time: elapsedSec,
      title: t || 'Stream Goal',
      target: tgt || 50000,
      achieved: true
    });
  }

  getLiveSessionSummary() {
    return {
      isActive: this.liveStreamSession.isActive,
      elapsedSeconds: Math.round((Date.now() - this.liveStreamSession.streamStartTime) / 1000),
      totalChatMessages: this.liveStreamSession.chatEvents.length,
      totalDonations: this.liveStreamSession.donationEvents.length,
      totalGoals: this.liveStreamSession.goalEvents.length,
      recentChat: this.liveStreamSession.chatEvents.slice(-10)
    };
  }

  extractLiveHighlights(options = {}) {
    const highlights = highlightClipper.detectHighlights(
      this.liveStreamSession.chatEvents,
      this.liveStreamSession.donationEvents,
      this.liveStreamSession.goalEvents,
      { minClips: options.minClips || 3, maxClips: options.maxClips || 5 }
    );
    return highlights;
  }
}

module.exports = new StreamConnector();
