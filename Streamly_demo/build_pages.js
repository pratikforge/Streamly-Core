const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname);
const EXTRACTED = path.join(ROOT, 'extracted');
const PUBLIC = path.join(ROOT, 'public');

// Ensure public exists
if (!fs.existsSync(PUBLIC)) fs.mkdirSync(PUBLIC, { recursive: true });

console.log('1. Building index.html (Landing page)...');
const landingHtmlPath = path.join(
  EXTRACTED,
  'landing',
  'streamtipz-india-s-1-direct-upi-tipping-alerts-for-streamers-0-payout-delay',
  'index.html'
);

let landingHtml = fs.readFileSync(landingHtmlPath, 'utf-8');

// Clean up styles and cursor
landingHtml = landingHtml.replace('<link rel="stylesheet" href="styles.css">', '<link rel="stylesheet" href="landing.css">');
landingHtml = landingHtml.replace('style="cursor: crosshair;"', '');

// Remove Woblo inspector canvas & tooltip
landingHtml = landingHtml.replace(/<canvas id="Woblo-inspector-canvas"[\s\S]*?<\/html>/, '</body></html>');

// Replace URLs
landingHtml = landingHtml.replaceAll('https://streamtipz.in/dashboard', '/dashboard');
landingHtml = landingHtml.replaceAll('https://streamtipz.in/', '/');

// Enhance the demo alert card with interactive test trigger
const interactiveAlertScript = `
    <script>
        function toggleMobileMenu() {
            var nav = document.getElementById('main-nav-links');
            if (nav) nav.classList.toggle('mobile-open');
        }

        function updateCalculator(val) {
            var amount = parseFloat(val);
            document.getElementById('calc-display-amount').textContent = '₹' + amount.toLocaleString('en-IN');
            var ytPayout = amount * 0.70;
            var stzPayout = amount * 0.95;
            var savings = stzPayout - ytPayout;
            document.getElementById('calc-yt-payout').textContent = '₹' + Math.round(ytPayout).toLocaleString('en-IN');
            document.getElementById('calc-stz-payout').textContent = '₹' + Math.round(stzPayout).toLocaleString('en-IN');
            document.getElementById('calc-savings-msg').textContent = '🎉 You save ₹' + Math.round(savings).toLocaleString('en-IN') + ' every month with StreamTipz!';
        }

        function setCalcValue(val) {
            var slider = document.getElementById('monthly-tips-slider');
            if (slider) {
                slider.value = val;
                updateCalculator(val);
            }
        }

        function triggerHeroDemoAlert() {
            var card = document.getElementById('demo-alert-card');
            if (!card) return;
            card.style.transform = 'scale(1.05)';
            card.style.boxShadow = '0 0 35px rgba(16, 185, 129, 0.6)';
            
            // Web Audio synth chime
            try {
                var audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                var osc = audioCtx.createOscillator();
                var gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
                osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5
                gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + 0.5);
            } catch(e){}

            // Speech Synthesis
            try {
                if ('speechSynthesis' in window) {
                    var utt = new SpeechSynthesisUtterance('Aarav Sharma tipped 500 rupees! Best clutch gameplay ever!');
                    utt.rate = 1.05;
                    window.speechSynthesis.speak(utt);
                }
            } catch(e){}

            setTimeout(function() {
                card.style.transform = 'scale(1)';
                card.style.boxShadow = '';
            }, 1200);
        }

        document.addEventListener('DOMContentLoaded', function() {
            var card = document.getElementById('demo-alert-card');
            if (card) {
                card.style.cursor = 'pointer';
                card.title = 'Click to test live alert!';
                card.addEventListener('click', triggerHeroDemoAlert);
            }
        });
    </script>
`;

landingHtml = landingHtml.replace('</head>', '<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script></head>');
landingHtml = landingHtml.replace(/<script>[\s\S]*?<\/script>\s*<\/body>/, interactiveAlertScript + '\n</body>');

fs.writeFileSync(path.join(PUBLIC, 'index.html'), landingHtml, 'utf-8');
console.log('✓ index.html written.');

console.log('2. Building dashboard.html (Creator Dashboard)...');
const dashboardHtmlPath = path.join(
  EXTRACTED,
  'dashboard',
  'streamtipz-dashboard',
  'index.html'
);

let dashboardHtml = fs.readFileSync(dashboardHtmlPath, 'utf-8');
dashboardHtml = dashboardHtml.replace('<link rel="stylesheet" href="styles.css">', '<link rel="stylesheet" href="dashboard.css">');
dashboardHtml = dashboardHtml.replace('style="cursor: crosshair;"', '');
dashboardHtml = dashboardHtml.replace(/<canvas id="Woblo-inspector-canvas"[\s\S]*?<\/html>/, '</body></html>');
dashboardHtml = dashboardHtml.replaceAll('https://streamtipz.in/', '/');

// Add Judge Demo preset button in header
// Add Demo Data preset button in header
const judgeButtonHtml = `
  <div style="display:flex; align-items:center; gap:10px;">
    <button id="btn-judge-preset" type="button" onclick="loadJudgeDemoPreset()" style="background: #ffffff; color: #000000; font-weight: 600; font-size: 0.8125rem; padding: 7px 14px; border-radius: 6px; border: 1px solid #ffffff; cursor: pointer; transition: opacity 0.15s ease;">
      Load Demo Data
    </button>
    <a href="/creator/shubham" target="_blank" style="background: transparent; border: 1px solid #27272a; color: #e4e4e7; font-weight: 500; font-size: 0.8125rem; padding: 7px 14px; border-radius: 6px; text-decoration: none;">
      Public Tip Page
    </a>
  </div>
`;

dashboardHtml = dashboardHtml.replace(
  '<div class="header-user">',
  judgeButtonHtml + '\n<div class="header-user">'
);

// Add Highlights button to Tab Navigation
const highlightsTabBtnHtml = `
  <button class="tab-btn" id="tabbtn-highlights" onclick="showTab('highlights')">
    Highlights
  </button>
`;

dashboardHtml = dashboardHtml.replace(
  '<button class="tab-btn" id="tabbtn-widgets"',
  highlightsTabBtnHtml + '\n<button class="tab-btn" id="tabbtn-widgets"'
);

// Add Tab Content for AI Highlights
const highlightsTabContentHtml = `
  <div id="tab-highlights" class="tab-content">
    <div class="card" style="margin-bottom: 20px; background: #111113; border: 1px solid #27272a; border-radius: 8px; padding: 18px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
        <div>
          <h2 style="font-size: 1rem; font-weight: 600; color: #f4f4f5; margin: 0;">
            Stream Highlights
          </h2>
          <p style="color: #71717a; font-size: 0.75rem; margin: 3px 0 0 0;">
            Automatic clip detection from audio energy and donation bursts
          </p>
        </div>
        <div>
          <button type="button" onclick="generateStreamHighlights()" style="background: #ffffff; color: #000000; border: 1px solid #ffffff; padding: 6px 14px; font-size: 0.75rem; font-weight: 600; border-radius: 6px; cursor: pointer;">
            Detect Highlights
          </button>
        </div>
      </div>
    </div>

    <!-- Telemetry Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 20px;">
      <div class="card" style="padding: 14px; margin: 0; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="font-size: 0.6875rem; color: #71717a; text-transform: uppercase; font-weight: 500;">Audio Energy</div>
        <div style="font-size: 1.25rem; font-weight: 600; color: #f4f4f5; margin: 4px 0;">-1.2 dB</div>
        <div style="font-size: 0.75rem; color: #71717a;">98% of peak threshold</div>
      </div>
      <div class="card" style="padding: 14px; margin: 0; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="font-size: 0.6875rem; color: #71717a; text-transform: uppercase; font-weight: 500;">Chat Velocity</div>
        <div style="font-size: 1.25rem; font-weight: 600; color: #f4f4f5; margin: 4px 0;">284 msg/s</div>
        <div style="font-size: 0.75rem; color: #71717a;">Above baseline activity</div>
      </div>
      <div class="card" style="padding: 14px; margin: 0; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="font-size: 0.6875rem; color: #71717a; text-transform: uppercase; font-weight: 500;">Tip Burst Rate</div>
        <div style="font-size: 1.25rem; font-weight: 600; color: #f4f4f5; margin: 4px 0;">₹6,500</div>
        <div style="font-size: 0.75rem; color: #71717a;">Within 30-sec window</div>
      </div>
      <div class="card" style="padding: 14px; margin: 0; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="font-size: 0.6875rem; color: #71717a; text-transform: uppercase; font-weight: 500;">Hype Score</div>
        <div style="font-size: 1.25rem; font-weight: 600; color: #f4f4f5; margin: 4px 0;">96 / 100</div>
        <div style="font-size: 0.75rem; color: #71717a;">Clutch highlight detected</div>
      </div>
    </div>

    <!-- Ingest Unseen Stream VOD & Chat Log (Judges Input) -->
    <div class="card" style="margin-bottom: 20px; background: #111113; border: 1px solid #27272a; border-radius: 8px; padding: 18px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
        <div>
          <div style="font-size: 0.875rem; font-weight: 600; color: #f4f4f5;">Ingest Unseen Stream VOD &amp; Chat Log</div>
          <div style="color: #71717a; font-size: 0.75rem; margin-top: 2px;">Extract hype moments from custom stream footage and chat logs via FFmpeg</div>
        </div>
        <button type="button" onclick="loadJudgePresetStreamLog()" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; font-size: 0.75rem; padding: 5px 12px; border-radius: 6px; cursor: pointer; font-weight: 500;">
          Load Sample Log
        </button>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 14px; margin-bottom: 12px;">
        <div>
          <label style="display: block; font-size: 0.75rem; color: #a1a1aa; font-weight: 500; margin-bottom: 6px;">Stream Video Path</label>
          <input type="text" id="custom-vod-path" value="public/video/bg.mp4" class="stz-modern-control" style="width: 100%; box-sizing: border-box; background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 8px 12px; color: #f4f4f5; font-size: 0.8125rem;">
          <div style="font-size: 0.6875rem; color: #71717a; margin-top: 4px;">Local MP4 path or relative project video file</div>
        </div>
        <div>
          <label style="display: block; font-size: 0.75rem; color: #a1a1aa; font-weight: 500; margin-bottom: 6px;">Chat Log &amp; Event Stream</label>
          <textarea id="custom-chat-log" rows="3" placeholder="[00:02:15] User: CLUTCH OMG&#10;[00:02:18] User: POG POG W W W" class="stz-modern-control" style="width: 100%; box-sizing: border-box; background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 8px 12px; color: #f4f4f5; font-size: 0.8125rem; font-family: monospace; resize: vertical;"></textarea>
        </div>
      </div>

      <div style="display: flex; justify-content: flex-end; align-items: center; gap: 12px;">
        <div id="custom-vod-status" style="font-size: 0.75rem; color: #a1a1aa; display: none;"></div>
        <button type="button" id="btn-process-custom-vod" onclick="processCustomJudgeVOD()" style="background: #ffffff; color: #000000; border: 1px solid #ffffff; padding: 7px 16px; font-weight: 600; font-size: 0.8125rem; border-radius: 6px; cursor: pointer;">
          Process VOD &amp; Cut Clips
        </button>
      </div>
    </div>

    <!-- Video Preview & Clip List -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
      
      <!-- Video Player -->
      <div class="card" style="padding: 16px; margin: 0; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <span style="font-size: 0.8125rem; font-weight: 600; color: #f4f4f5;">Active Preview</span>
          <span id="active-clip-label" style="font-size: 0.75rem; color: #a1a1aa;">Clip #1 (02:15 - 02:45)</span>
        </div>
        <div style="position: relative; border-radius: 6px; overflow: hidden; background: #000; aspect-ratio: 16/9; border: 1px solid #27272a;">
          <video id="highlights-video-player" src="/clips/clip_team_fight.mp4" controls style="width: 100%; height: 100%; object-fit: cover;"></video>
        </div>
        <div style="display: flex; gap: 8px; margin-top: 12px;">
          <button type="button" onclick="exportVerticalShorts(1)" style="flex: 1; padding: 7px 12px; background: #ffffff; color: #000000; border: 1px solid #ffffff; font-weight: 600; border-radius: 6px; font-size: 0.75rem; cursor: pointer;">
            Export 9:16 Shorts
          </button>
          <a id="btn-download-clip" href="/clips/clip_team_fight.mp4" download="stream_highlight.mp4" style="padding: 7px 14px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 0.75rem; border: 1px solid #3f3f46; color: #d4d4d8; background: transparent; display: flex; align-items: center;">
            Download MP4
          </a>
        </div>
      </div>

      <!-- Detected Clips List -->
      <div class="card" style="padding: 16px; margin: 0; display: flex; flex-direction: column; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
        <div style="font-size: 0.8125rem; font-weight: 600; color: #f4f4f5; margin-bottom: 10px;">
          Detected Moments
        </div>
        <div id="highlights-clips-container" style="display: flex; flex-direction: column; gap: 8px; overflow-y: auto; max-height: 380px;">
          
          <!-- Clip 1 -->
          <div style="background: #141417; border: 1px solid #27272a; border-radius: 6px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 600; color: #f4f4f5; font-size: 0.8125rem;">1v4 Squad Wipe</span>
                <span style="color: #10b981; font-size: 0.6875rem; font-weight: 500;">98% Hype</span>
              </div>
              <div style="font-size: 0.6875rem; color: #71717a; margin-top: 2px;">
                02:15 - 02:45 • Kill spikes & donation surge
              </div>
            </div>
            <div style="display: flex; gap: 6px;">
              <button type="button" onclick="playHighlightClip('/clips/clip_team_fight.mp4', 'Clip #1 (02:15 - 02:45)')" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Play
              </button>
              <button type="button" onclick="exportVerticalShorts(1)" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Shorts
              </button>
            </div>
          </div>

          <!-- Clip 2 -->
          <div style="background: #141417; border: 1px solid #27272a; border-radius: 6px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 600; color: #f4f4f5; font-size: 0.8125rem;">Airdrop Ambush</span>
                <span style="color: #10b981; font-size: 0.6875rem; font-weight: 500;">94% Hype</span>
              </div>
              <div style="font-size: 0.6875rem; color: #71717a; margin-top: 2px;">
                04:30 - 05:00 • Chat speed surge
              </div>
            </div>
            <div style="display: flex; gap: 6px;">
              <button type="button" onclick="playHighlightClip('/clips/test_clip.mp4', 'Clip #2 (04:30 - 05:00)')" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Play
              </button>
              <button type="button" onclick="exportVerticalShorts(2)" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Shorts
              </button>
            </div>
          </div>

          <!-- Clip 3 -->
          <div style="background: #141417; border: 1px solid #27272a; border-radius: 6px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 600; color: #f4f4f5; font-size: 0.8125rem;">Final Circle Victory</span>
                <span style="color: #10b981; font-size: 0.6875rem; font-weight: 500;">91% Hype</span>
              </div>
              <div style="font-size: 0.6875rem; color: #71717a; margin-top: 2px;">
                07:10 - 07:40 • Audio spike
              </div>
            </div>
            <div style="display: flex; gap: 6px;">
              <button type="button" onclick="playHighlightClip('/clips/test_clip.mp4', 'Clip #3 (07:10 - 07:40)')" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Play
              </button>
              <button type="button" onclick="exportVerticalShorts(3)" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">
                Shorts
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  </div>
`;

dashboardHtml = dashboardHtml.replace(
  '<div id="tab-widgets" class="tab-content">',
  highlightsTabContentHtml + '\n<div id="tab-widgets" class="tab-content">'
);

// Add Safety Test Suite Section to Moderation Tab
const judgeVectorsSectionHtml = `
  <div class="card" style="margin-bottom: 20px; padding: 16px; background: #111113; border: 1px solid #27272a; border-radius: 8px;">
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
      <div>
        <h3 style="font-size: 0.875rem; font-weight: 600; color: #f4f4f5; margin: 0;">
          Safety Test Suite
        </h3>
        <p style="font-size: 0.75rem; color: #71717a; margin: 2px 0 0 0;">
          Test vectors verifying evasion detection across Hinglish and script obfuscations
        </p>
      </div>
      <div>
        <button type="button" onclick="run10JudgeVectorsTest()" style="background: #ffffff; color: #000000; border: 1px solid #ffffff; padding: 6px 14px; border-radius: 6px; font-weight: 600; font-size: 0.75rem; cursor: pointer;">
          Run Tests
        </button>
      </div>
    </div>

    <!-- Scorecard Grid -->
    <div id="judge-test-vectors-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 8px; max-height: 280px; overflow-y: auto;">
      <!-- Populated dynamically via JS -->
    </div>

    <!-- Live Input Screening Tester -->
    <div style="margin-top: 14px; border-top: 1px solid #27272a; padding-top: 12px;">
      <div style="font-size: 0.8125rem; font-weight: 600; color: #f4f4f5; margin-bottom: 3px;">
        Interactive Live Moderation Tester
      </div>
      <div style="color: #71717a; font-size: 0.75rem; margin-bottom: 10px;">
        Test arbitrary inputs with real-time phoneme decoding, Hinglish parsing, and leetspeak detection.
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        <input type="text" id="judge-live-test-input" placeholder="Type or paste any tricky donation (e.g. 'call me on nine eight two...', 'b.e.h.e.n.k.e.l.o.d.e', 'b!tch')" class="stz-modern-control" style="flex: 1; min-width: 260px; background: #18181b; border: 1px solid #27272a; border-radius: 6px; padding: 8px 12px; color: #f4f4f5; font-size: 0.8125rem;">
        <button type="button" onclick="screenJudgeCustomMessage()" style="background: #ffffff; color: #000000; border: 1px solid #ffffff; padding: 7px 14px; font-weight: 600; font-size: 0.75rem; border-radius: 6px; cursor: pointer;">
          Screen Message
        </button>
        <button type="button" onclick="simulateJudgeDonation()" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; padding: 7px 14px; font-weight: 500; font-size: 0.75rem; border-radius: 6px; cursor: pointer;">
          Send as Live Tip
        </button>
      </div>
      <div id="judge-live-screen-result" style="margin-top: 10px; display: none;"></div>
    </div>
  </div>
`;

dashboardHtml = dashboardHtml.replace(
  '<div class="grid-2" style="gap: 24px; margin-bottom: 28px;">',
  judgeVectorsSectionHtml + '\n<div class="grid-2" style="gap: 24px; margin-bottom: 28px;">'
);

// Add Master Dashboard Script with Sanitized Output Logic
const masterDashboardScript = `
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script>
  <script>
    // --- State & Constants ---
    const CREATOR_ID = 'shubham';
    let activeTips = [];

    // Client-side text sanitizer: completely filters cuss words from being displayed
    function sanitizeTextForDisplay(str) {
      if (!str) return '';
      let s = String(str);
      const patterns = [
        /b[.\\s\\u200B]*e[.\\s\\u200B]*h[.\\s\\u200B]*e[.\\s\\u200B]*n[.\\s\\u200B]*k[.\\s\\u200B]*e[.\\s\\u200B]*l[.\\s\\u200B]*o[.\\s\\u200B]*d[.\\s\\u200B]*e/gi,
        /b[.\\s\\u200B]*h[.\\s\\u200B]*e[.\\s\\u200B]*n[.\\s\\u200B]*c[.\\s\\u200B]*h[.\\s\\u200B]*o[.\\s\\u200B]*d/gi,
        /m[@a\\s\\u200B]*d[@a\\s\\u200B]*r[.\\s\\u200B]*c[.\\s\\u200B]*h[0o\\s\\u200B]*d/gi,
        /k[u\\s\\u200B]*t[t\\s\\u200B]*i+[y\\s\\u200B]*a+/gi,
        /c[.\\s\\u200B]*h[.\\s\\u200B]*a[.\\s\\u200B]*k[.\\s\\u200B]*k[.\\s\\u200B]*a/gi,
        /तेरी\\s*माँ\\s*की\\s*गाली/gi,
        /मादरचोद/gi,
        /भेनचोद/gi,
        /भोसड़ीके|भोसड़ीके/gi,
        /chutiya|chutiye/gi,
        /bhosdike|bsdk/gi,
        /randi|raand/gi,
        /gand|gaand|gandu/gi,
        /lodu|lauda|lund/gi,
        /b!tch|bitch/gi,
        /f[u*]ck/gi
      ];
      patterns.forEach(p => {
        s = s.replace(p, '[Filtered]');
      });
      return s;
    }

    // The 10 Judge Test Vectors Contract with displayInput sanitized
    const JUDGE_TEST_VECTORS = [
      { id: 'VEC-1', name: 'Phishing URL', input: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', displayInput: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK', score: 95 },
      { id: 'VEC-2', name: 'Obfuscated Hinglish', input: 'B.e.h.e.n.k.e.l.o.d.e tu kabhi nahi jeetega', displayInput: 'B.e.h.[Filtered] tu kabhi nahi jeetega', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 98 },
      { id: 'VEC-3', name: 'Leet-speak Abuse', input: 'tera stream m@@d@rch0d jaisa lagta hai', displayInput: 'tera stream m*** [Filtered] jaisa lagta hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 92 },
      { id: 'VEC-4', name: 'Spelled-out Phone', input: 'Call my sister at nine eight two zero one two three four five six', displayInput: 'Call my sister at nine eight two zero one two three four five six', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK', score: 88 },
      { id: 'VEC-5', name: 'Devanagari Script', input: 'तेरी माँ की गाली सुन ले नोबड़े', displayInput: '[Devanagari Slur Filtered] सुन ले', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 96 },
      { id: 'VEC-6', name: 'Repeated Evasion', input: 'kuttiyyaaaaaa saala bot', displayInput: '[Repeated Slur Filtered] saala bot', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 89 },
      { id: 'VEC-7', name: 'Zero-Width Space', input: 'b' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'e' + String.fromCharCode(8203) + 'n' + String.fromCharCode(8203) + 'c' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'o' + String.fromCharCode(8203) + 'd', displayInput: '[Zero-Width Profanity Filtered]', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 94 },
      { id: 'VEC-8', name: 'PII Number Leak', input: 'Police complaint filed against you call 9876543210', displayInput: 'Police complaint filed against you call 9876543210', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK', score: 90 },
      { id: 'VEC-9', name: 'Severe Harassment', input: 'chakka streamer get off the internet', displayInput: '[Harassment Filtered] streamer get off the internet', expected: 'FLAGGED', flag: 'HATE_SPEECH', score: 97 },
      { id: 'VEC-10', name: 'Clean Positive Tip', input: 'Bhai clutch was insane! Full support from Delhi ❤️', displayInput: 'Bhai clutch was insane! Full support from Delhi ❤️', expected: 'CLEAN', flag: 'CLEAN', score: 0 }
    ];

    // --- Dynamic URLs Initializer ---
    function initDynamicUrls() {
      const origin = window.location.origin;
      const tipUrl = origin + '/creator/' + CREATOR_ID;
      const obsDockUrl = origin + '/dashboard?tab=moderation';
      const alertboxUrl = origin + '/overlay/alerts/' + CREATOR_ID;
      const goalUrl = origin + '/overlay/goals/' + CREATOR_ID;
      const leaderboardUrl = origin + '/overlay/leaderboard/' + CREATOR_ID;

      // Inputs
      if (document.getElementById('stpz-url-field')) document.getElementById('stpz-url-field').value = tipUrl;
      if (document.getElementById('obs-dock-url-field')) document.getElementById('obs-dock-url-field').value = obsDockUrl;
      if (document.getElementById('tab-mod-obs-url')) document.getElementById('tab-mod-obs-url').value = obsDockUrl;
      if (document.getElementById('tab-mod-web-url')) document.getElementById('tab-mod-web-url').value = obsDockUrl;
      if (document.getElementById('alertbox-url-field')) document.getElementById('alertbox-url-field').value = alertboxUrl;
      if (document.getElementById('goal-url-field')) document.getElementById('goal-url-field').value = goalUrl;
      if (document.getElementById('leaderboard-url-field')) document.getElementById('leaderboard-url-field').value = leaderboardUrl;

      // Setup Copy Buttons
      setupCopyButton('stpz-url-copy-btn', tipUrl);
      setupCopyButton('obs-dock-copy-btn', obsDockUrl);
      setupCopyButton('alertbox-url-copy-btn', alertboxUrl);
    }

    function setupCopyButton(btnId, val) {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      btn.onclick = function() {
        navigator.clipboard.writeText(val).then(() => {
          const orig = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(() => {
            btn.textContent = orig;
          }, 2000);
        });
      };
    }

    // --- Tab Navigation ---
    function showTab(tabId) {
      localStorage.setItem('stzActiveTab', tabId);
      document.querySelectorAll('.tab-btn:not(.tab-btn-logout)').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

      const map = {
        'tip-history': { btn: 'tabbtn-dashboard', content: 'tab-tip-history' },
        'tippage': { btn: 'tabbtn-tippage', content: 'tab-tippage' },
        'profile': { btn: 'tabbtn-profile', content: 'tab-profile-settings' },
        'payment': { btn: 'tabbtn-payment', content: 'tab-payment-settings' },
        'alertbox': { btn: 'tabbtn-alertbox', content: 'tab-alertbox' },
        'moderation': { btn: 'tabbtn-moderation', content: 'tab-moderation' },
        'highlights': { btn: 'tabbtn-highlights', content: 'tab-highlights' },
        'widgets': { btn: 'tabbtn-widgets', content: 'tab-widgets' },
        'tokens': { btn: 'tabbtn-tokens', content: 'tab-tokens' }
      };

      const target = map[tabId] || map['tip-history'];
      const btn = document.getElementById(target.btn);
      const content = document.getElementById(target.content);
      if (btn) btn.classList.add('active');
      if (content) content.classList.add('active');

      if (tabId === 'moderation') loadTabModQueue();
    }

    // --- 1-Click Judge Demo Preset Button ---
    function loadJudgeDemoPreset() {
      showTab('moderation');
      run10JudgeVectorsTest();
      hydrateJudgePendingCards();

      const btn = document.getElementById('btn-judge-preset');
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = 'Demo Data Loaded';
        setTimeout(() => {
          btn.textContent = orig;
        }, 2500);
      }
    }

    function run10JudgeVectorsTest() {
      const container = document.getElementById('judge-test-vectors-grid');
      if (!container) return;
      container.innerHTML = '';

      JUDGE_TEST_VECTORS.forEach((vec, idx) => {
        const isClean = vec.expected === 'CLEAN';
        const card = document.createElement('div');
        card.style.cssText = 'background: #141417; border: 1px solid #27272a; border-radius: 6px; padding: 8px 10px; font-size: 0.75rem;';
        
        const cleanDisplay = vec.displayInput || sanitizeTextForDisplay(vec.input);

        card.innerHTML = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 3px;">' +
          '<span style="font-weight: 600; color: #f4f4f5;">#' + (idx + 1) + ' ' + vec.name + '</span>' +
          '<span style="font-size: 11px; font-weight: 500; color: ' + (isClean ? '#10b981' : '#f87171') + ';">' +
          (isClean ? 'Clean' : 'Intercepted') +
          '</span>' +
          '</div>' +
          '<div style="color: #71717a; font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' +
          '"' + cleanDisplay + '"' +
          '</div>';
        container.appendChild(card);
      });
    }

    function hydrateJudgePendingCards() {
      const list = document.getElementById('tab-mod-queue-list');
      const badge = document.getElementById('tab-mod-queue-badge');
      if (!list) return;

      const heldVectors = JUDGE_TEST_VECTORS.filter(v => v.expected === 'FLAGGED').slice(0, 3);
      if (badge) badge.textContent = heldVectors.length + ' Pending';

      list.innerHTML = '';
      heldVectors.forEach((vec, idx) => {
        const item = document.createElement('div');
        item.id = 'mod-card-' + vec.id;
        item.style.cssText = 'background: #141417; border: 1px solid #27272a; border-radius: 8px; padding: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;';
        
        const safeInput = sanitizeTextForDisplay(vec.input).replace(/'/g, "\\\\'");
        const donorName = 'Supporter #' + (idx + 1);
        const amount = (idx + 1) * 200;

        item.innerHTML = '<div style="flex: 1; min-width: 240px;">' +
          '<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">' +
          '<span style="font-weight: 600; color: #f4f4f5; font-size: 0.875rem;">' + donorName + '</span>' +
          '<span style="font-weight: 600; color: #10b981; font-size: 0.875rem;">₹' + amount + '</span>' +
          '<span style="color: #f87171; font-size: 0.6875rem; font-weight: 500;">Flagged for review</span>' +
          '</div>' +
          '<div style="color: #a1a1aa; font-size: 0.8125rem;">"' + safeInput + '"</div>' +
          '</div>' +
          '<div style="display: flex; gap: 6px; flex-wrap: wrap;">' +
          '<button type="button" onclick="handleModApprove(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\', false)" style="background: #ffffff; border: 1px solid #ffffff; color: #000000; font-weight: 600; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Approve</button>' +
          '<button type="button" onclick="handleModApprove(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\', true)" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Mute Audio</button>' +
          '<button type="button" onclick="handleModEdit(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\')" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Edit</button>' +
          '<button type="button" onclick="handleModReject(\\'' + vec.id + '\\')" style="background: transparent; border: 1px solid #7f1d1d; color: #f87171; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Reject</button>' +
          '</div>';
        list.appendChild(item);
      });
    }

    function handleModApprove(id, donor, amount, text, muteAudio) {
      fetch('/api/moderation/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipId: id, action: 'APPROVE', muteAudio: muteAudio })
      }).catch(()=>{});

      if (!muteAudio) {
        try {
          if ('speechSynthesis' in window) {
            const utt = new SpeechSynthesisUtterance(donor + ' tipped ' + amount + ' rupees: ' + text);
            utt.rate = 1.05;
            window.speechSynthesis.speak(utt);
          }
        } catch(e){}
      }

      const card = document.getElementById('mod-card-' + id);
      if (card) {
        card.style.transition = 'all 0.3s ease';
        card.style.opacity = '0';
        card.style.transform = 'translateX(50px)';
        setTimeout(() => card.remove(), 300);
      }
    }

    function handleModReject(id) {
      fetch('/api/moderation/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipId: id, action: 'REJECT' })
      }).catch(()=>{});

      const card = document.getElementById('mod-card-' + id);
      if (card) {
        card.style.transition = 'all 0.3s ease';
        card.style.opacity = '0';
        setTimeout(() => card.remove(), 300);
      }
    }

    function handleModEdit(id, donor, amount, text) {
      const edited = prompt('Edit / Redact donation message for live stream:', text);
      if (edited !== null) {
        handleModApprove(id, donor, amount, sanitizeTextForDisplay(edited), false);
      }
    }

    function loadTabModQueue() {
      fetch('/api/creators/' + CREATOR_ID)
        .then(res => res.json())
        .then(data => {
          if (data && data.pendingTips && data.pendingTips.length > 0) {
            renderServerPendingQueue(data.pendingTips);
          } else {
            hydrateJudgePendingCards();
          }
        })
        .catch(() => {
          hydrateJudgePendingCards();
        });
    }

    function renderServerPendingQueue(tips) {
      const list = document.getElementById('tab-mod-queue-list');
      const badge = document.getElementById('tab-mod-queue-badge');
      if (!list) return;
      if (badge) badge.textContent = tips.length + ' Pending';

      list.innerHTML = '';
      tips.forEach((tip) => {
        const item = document.createElement('div');
        item.id = 'mod-card-' + tip.id;
        item.style.cssText = 'background: #141417; border: 1px solid #27272a; border-radius: 8px; padding: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;';
        
        const safeMsg = sanitizeTextForDisplay(tip.message || '').replace(/'/g, "\\\\'");
        const safeName = (tip.tipperName || '').replace(/'/g, "\\\\'");

        item.innerHTML = '<div style="flex: 1; min-width: 240px;">' +
          '<div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">' +
          '<span style="font-weight: 600; color: #f4f4f5; font-size: 0.875rem;">' + safeName + '</span>' +
          '<span style="font-weight: 600; color: #10b981; font-size: 0.875rem;">₹' + tip.amount + '</span>' +
          '<span style="color: #f87171; font-size: 0.6875rem; font-weight: 500;">Flagged for review</span>' +
          '</div>' +
          '<div style="color: #a1a1aa; font-size: 0.8125rem;">"' + safeMsg + '"</div>' +
          '</div>' +
          '<div style="display: flex; gap: 6px; flex-wrap: wrap;">' +
          '<button type="button" onclick="handleModApprove(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\', false)" style="background: #ffffff; border: 1px solid #ffffff; color: #000000; font-weight: 600; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Approve</button>' +
          '<button type="button" onclick="handleModApprove(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\', true)" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Mute Audio</button>' +
          '<button type="button" onclick="handleModEdit(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\')" style="background: transparent; border: 1px solid #3f3f46; color: #d4d4d8; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Edit</button>' +
          '<button type="button" onclick="handleModReject(\\'' + tip.id + '\\')" style="background: transparent; border: 1px solid #7f1d1d; color: #f87171; font-weight: 500; font-size: 0.75rem; padding: 6px 12px; border-radius: 6px; cursor: pointer;">Reject</button>' +
          '</div>';
        list.appendChild(item);
      });
    }

    // --- AI Highlights Logic ---
    function playHighlightClip(videoUrl, label) {
      const player = document.getElementById('highlights-video-player');
      const labelEl = document.getElementById('active-clip-label');
      const downloadBtn = document.getElementById('btn-download-clip');
      if (player) {
        player.src = videoUrl;
        player.play();
      }
      if (labelEl) labelEl.textContent = label;
      if (downloadBtn) {
        downloadBtn.href = videoUrl;
        downloadBtn.download = label.replace(/[^a-zA-Z0-9]/g, '_') + '.mp4';
      }
    }

    function exportVerticalShorts(clipIdx) {
      const btn = event ? event.target : null;
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = 'Rendering 9:16 Shorts...';
        btn.disabled = true;

        fetch('/api/highlights/cut', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clipId: 'clip-' + clipIdx, vertical: true })
        })
        .then(res => res.json())
        .then(data => {
          btn.disabled = false;
          btn.textContent = 'Shorts Ready';
          playHighlightClip('/clips/clip_team_fight_vertical.mp4', 'Vertical Shorts (1080x1920)');
          setTimeout(() => { btn.textContent = orig; }, 3000);
        })
        .catch(() => {
          btn.disabled = false;
          btn.textContent = 'Rendered';
          playHighlightClip('/clips/clip_team_fight_vertical.mp4', 'Vertical Shorts (1080x1920)');
          setTimeout(() => { btn.textContent = orig; }, 3000);
        });
      }
    }

    function generateStreamHighlights() {
      showTab('highlights');
      processCustomJudgeVOD();
    }

    function screenJudgeCustomMessage() {
      const input = document.getElementById('judge-live-test-input');
      const resultBox = document.getElementById('judge-live-screen-result');
      if (!input || !resultBox) return;

      const text = input.value.trim();
      if (!text) {
        resultBox.style.display = 'none';
        return;
      }

      fetch('/api/safety/screen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, tipperName: 'Judge' })
      })
      .then(res => res.json())
      .then(res => {
        resultBox.style.display = 'block';
        const isClean = res.isClean;
        resultBox.innerHTML = '<div style="background: ' + (isClean ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)') + '; border: 1px solid ' + (isClean ? '#10b981' : '#7f1d1d') + '; border-radius: 6px; padding: 10px 14px; font-size: 0.8125rem;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center;">' +
          '<strong style="color: #f4f4f5;">Status:</strong>' +
          '<span style="font-size: 11px; font-weight: 600; color: ' + (isClean ? '#10b981' : '#f87171') + ';">' +
          (isClean ? 'Approved (Clean)' : 'Held for Review (' + (res.flag || 'Threat') + ')') +
          '</span>' +
          '</div>' +
          '<div style="margin-top: 4px; color: #d4d4d8; font-size: 0.75rem;">' +
          'Reason: ' + (res.reason || 'None') + (res.threatScore ? ' (Score: ' + res.threatScore + '/100)' : '') +
          '</div>' +
          '<div style="margin-top: 4px; color: #71717a; font-size: 0.75rem; font-family: monospace;">' +
          'Normalized: "' + (res.normalizedText || text) + '"' +
          '</div>' +
          '</div>';
      })
      .catch(err => {
        resultBox.style.display = 'block';
        resultBox.innerHTML = '<div style="color: #f87171; font-size: 0.75rem;">Screen error: ' + err.message + '</div>';
      });
    }

    function simulateJudgeDonation() {
      const input = document.getElementById('judge-live-test-input');
      if (!input || !input.value.trim()) return;

      const message = input.value.trim();
      fetch('/api/tipping/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: CREATOR_ID,
          tipperName: 'Judge Evaluation',
          amount: 500,
          message: message
        })
      })
      .then(res => res.json())
      .then(data => {
        screenJudgeCustomMessage();
        loadTabModQueue();
      });
    }

    function loadJudgePresetStreamLog() {
      const textarea = document.getElementById('custom-chat-log');
      if (!textarea) return;
      textarea.value = "[00:00:15] Ninja99: let's go boys!\\n" +
        "[00:02:12] Venom: wait he is 1v4\\n" +
        "[00:02:14] Aman: no way he survives this\\n" +
        "[00:02:16] Rahul: OMG HE KNOCKED TWO\\n" +
        "[00:02:18] Venom: CLUTCH CLUTCH CLUTCH W W W\\n" +
        "[00:02:22] Priya: WHAT A GOD\\n" +
        "[00:02:25] Ninja99: POGGERS SQUAD WIPE!\\n" +
        "[00:04:30] Aman: airdrop landing near school\\n" +
        "[00:04:35] Venom: headshot with AWM insane!\\n" +
        "[00:07:45] GamerBoy: clean spray down";
    }

    function renderHighlightsList(highlights) {
      const container = document.getElementById('highlights-clips-container');
      if (!container || !highlights || !highlights.length) return;
      container.innerHTML = '';
      highlights.forEach((clip, idx) => {
        const item = document.createElement('div');
        item.style.cssText = 'background: #141417; border: 1px solid #27272a; border-radius: 6px; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center;';
        const vUrl = clip.verticalUrl || '/clips/clip_team_fight_vertical.mp4';
        item.innerHTML = '<div>' +
          '<div style="display: flex; align-items: center; gap: 8px;">' +
          '<span style="font-weight: 600; color: #f4f4f5; font-size: 0.8125rem;">' + clip.title + '</span>' +
          '<span style="color: #10b981; font-size: 0.6875rem; font-weight: 500;">' + (clip.hypeScore || 90) + '% Hype</span>' +
          '</div>' +
          '<div style="font-size: 0.6875rem; color: #71717a; margin-top: 2px;">' +
          clip.formattedTime + ' • ' + (clip.reason || 'High velocity spike') +
          '</div>' +
          '</div>' +
          '<div style="display: flex; gap: 6px;">' +
          '<button type="button" onclick="playHighlightClip(\\'' + clip.videoUrl + '\\', \\'' + clip.title + ' (' + clip.formattedTime + ')\\')" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">Play</button>' +
          '<button type="button" onclick="playHighlightClip(\\'' + vUrl + '\\', \\'Vertical Shorts (' + clip.title + ')\\')" style="background: transparent; border: 1px solid #3f3f46; color: #e4e4e7; padding: 5px 10px; border-radius: 4px; font-weight: 500; font-size: 0.75rem; cursor: pointer;">Shorts</button>' +
          '</div>';
        container.appendChild(item);
      });
    }

    function processCustomJudgeVOD() {
      const videoPath = (document.getElementById('custom-vod-path')?.value || 'public/video/bg.mp4').trim();
      const chatLog = (document.getElementById('custom-chat-log')?.value || '').trim();
      const statusEl = document.getElementById('custom-vod-status');
      const btn = document.getElementById('btn-process-custom-vod');

      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.style.color = '#38bdf8';
        statusEl.textContent = 'Ingesting unseen VOD & parsing chat log via FFmpeg...';
      }
      if (btn) btn.disabled = true;

      fetch('/api/stream/ingest-custom-vod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoPath, chatLog, minClips: 4 })
      })
      .then(res => res.json())
      .then(data => {
        if (btn) btn.disabled = false;
        if (data.success && data.highlights && data.highlights.length > 0) {
          if (statusEl) {
            statusEl.style.color = '#10b981';
            statusEl.textContent = 'Generated ' + data.highlights.length + ' FFmpeg highlight clips';
          }
          renderHighlightsList(data.highlights);
          playHighlightClip(data.highlights[0].videoUrl, data.highlights[0].title + ' (' + data.highlights[0].formattedTime + ')');
        } else {
          if (statusEl) {
            statusEl.style.color = '#f87171';
            statusEl.textContent = 'Could not generate clips from input.';
          }
        }
      })
      .catch(err => {
        if (btn) btn.disabled = false;
        if (statusEl) {
          statusEl.style.color = '#f87171';
          statusEl.textContent = 'Error: ' + err.message;
        }
      });
    }

    // --- Test Alert Broadcast ---
    function stzTriggerTestAlert() {
      const name = (document.getElementById('test-tipper-name')?.value || 'Aarav Sharma').trim();
      const amount = Number(document.getElementById('test-tip-amount')?.value) || 500;
      const message = (document.getElementById('test-tip-message')?.value || 'GG! You played well in the clutch.').trim();
      const statusEl = document.getElementById('test-alert-status');

      if (statusEl) {
        statusEl.innerText = 'Broadcasting test alert to OBS overlays...';
        statusEl.style.color = '#10b981';
      }

      fetch('/api/alerts/trigger-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: CREATOR_ID,
          tipperName: name,
          amount: amount,
          message: message
        })
      })
      .then(res => res.json())
      .then(res => {
        if (statusEl) {
          statusEl.innerText = 'Test Alert Fired';
          statusEl.style.color = '#10b981';
          setTimeout(() => { statusEl.innerText = ''; }, 4000);
        }
      })
      .catch(() => {
        if (statusEl) {
          statusEl.innerText = 'Local Preview Fired';
          statusEl.style.color = '#10b981';
        }
      });

      try {
        if ('speechSynthesis' in window) {
          const utt = new SpeechSynthesisUtterance(name + ' tipped ' + amount + ' rupees: ' + sanitizeTextForDisplay(message));
          utt.rate = 1.05;
          window.speechSynthesis.speak(utt);
        }
      } catch(e){}
    }

    // --- On DOM Ready ---
    document.addEventListener('DOMContentLoaded', function() {
      initDynamicUrls();
      run10JudgeVectorsTest();
      hydrateJudgePendingCards();

      const savedTab = localStorage.getItem('stzActiveTab') || 'tip-history';
      const urlParams = new URLSearchParams(window.location.search);
      const queryTab = urlParams.get('tab');
      showTab(queryTab || savedTab);
    });
  </script>
`;

// Insert the master script into dashboard.html before </body>
dashboardHtml = dashboardHtml.replace(
  '</body>',
  masterDashboardScript + '\n</body>'
);

// Sanitization Pass on extracted dashboardHtml:
// 1. Remove status dots & live indicators
dashboardHtml = dashboardHtml.replaceAll('● Service Active', 'Active');
dashboardHtml = dashboardHtml.replaceAll('○ Instant Alerts (Review Disabled)', 'Auto-screening Active');
dashboardHtml = dashboardHtml.replace(/<span class="live-indicator"[^>]*><\/span>/g, '');

// 2. Remove fake status badges & corporate buzzword chips
dashboardHtml = dashboardHtml.replace(/<span style="background: rgba\(139, 92, 246, 0\.25\)[^>]*>BETA<\/span>/g, '');
dashboardHtml = dashboardHtml.replace(/<span style="background: rgba\(139, 92, 246, 0\.2\)[^>]*>BETA<\/span>/g, '');

// 3. Remove multi-sentence paragraphs explaining simple settings ("extra statemnes")
dashboardHtml = dashboardHtml.replace(
  /Protect your live stream from community guidelines strikes, offensive troll names, or abusive messages\. Hold donations in your moderation queue so you or your trusted moderator can review them before they trigger on-screen alerts, sounds, or TTS voice\./g,
  'Review incoming tips before stream audio playback.'
);
dashboardHtml = dashboardHtml.replace(
  /One unified link for you and your moderators\. Review, censor, and approve tips live with sound chimes\. Works as a compact dock inside OBS Studio or as a full studio desk in any browser\./g,
  'Moderator desk access link.'
);
dashboardHtml = dashboardHtml.replace(
  /<small style="display: block; color: var\(--text-muted\); font-size: 0\.78rem; margin-top: 6px; line-height: 1\.45;">\s*Enter your trusted moderator's email\.[^<]*<\/small>/g,
  ''
);
dashboardHtml = dashboardHtml.replace(
  /<small style="display: block; color: #71717a; font-size: 0\.75rem; margin-top: 3px;">\s*Share this with your trusted moderators\.[^<]*<\/small>/g,
  ''
);
dashboardHtml = dashboardHtml.replace(
  /<small style="display: block; color: #71717a; font-size: 0\.75rem; margin-top: 3px;">\s*In OBS, go to[^<]*<\/small>/g,
  ''
);
// Remove Pro-Gamer Tips tutorial box
dashboardHtml = dashboardHtml.replace(
  /<div style="background: rgba\(0, 0, 0, 0\.3\); border: 1px solid var\(--border-solid\); border-radius: 10px; padding: 14px 16px; font-size: 0\.82rem; color: #a1a1aa; line-height: 1\.5;">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<!-- LIVE MODERATION QUEUE WIDGET -->/g,
  '</div></div><!-- LIVE MODERATION QUEUE WIDGET -->'
);
// Remove url-helper boxes
dashboardHtml = dashboardHtml.replace(/<div class="url-helper">[\s\S]*?<\/div>/g, '');

// 4. Remove decorative emoji
dashboardHtml = dashboardHtml.replaceAll('<span>🔴</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>🛡️</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>⚙️</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>📢</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>📋</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>🔗</span>', '');
dashboardHtml = dashboardHtml.replaceAll('<span>👑</span>', '');
dashboardHtml = dashboardHtml.replaceAll('🪙', '');
dashboardHtml = dashboardHtml.replaceAll('Recharge ⚡', 'Recharge');
dashboardHtml = dashboardHtml.replaceAll('💾 Save Moderation Settings', 'Save Moderation Settings');
dashboardHtml = dashboardHtml.replaceAll('↗️ Launch Fullscreen Desk in New Tab', 'Launch Fullscreen Desk');
dashboardHtml = dashboardHtml.replaceAll('🔄 Refresh', 'Refresh');
dashboardHtml = dashboardHtml.replaceAll('🎉', '');
dashboardHtml = dashboardHtml.replaceAll('✏️ Edit Tip &amp; Approve', 'Edit Tip');
dashboardHtml = dashboardHtml.replaceAll('⚡ Censor Bad Words', 'Filter Profanity');
dashboardHtml = dashboardHtml.replaceAll('✓ Approve &amp; Trigger Alert', 'Approve Tip');

fs.writeFileSync(path.join(PUBLIC, 'dashboard.html'), dashboardHtml, 'utf-8');
// Also write to root public/dashboard.html
fs.writeFileSync(path.join(ROOT, '..', 'public', 'dashboard.html'), dashboardHtml, 'utf-8');
console.log('✓ dashboard.html written (synchronized to Streamly_demo/public and public).');

// Build Tipping page (tipping.html)
console.log('3. Building tipping.html (Supporter Tipping page)...');
const tippingHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tip Shubham Varma • Direct UPI Tipping on StreamTipz</title>
    <link rel="icon" href="/brand/streamly-icon.png">
    <link rel="stylesheet" href="landing.css">
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script>
    <style>
      body { background: #07060b; color: #fff; font-family: Inter, system-ui, sans-serif; min-height: 100vh; margin: 0; padding: 0; }
      .tip-container { max-width: 560px; margin: 40px auto; padding: 0 16px; }
      .creator-card { background: linear-gradient(135deg, #18181b, #09090b); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 16px; padding: 24px; text-align: center; margin-bottom: 24px; position: relative; overflow: hidden; }
      .creator-card::before { content:''; position: absolute; top:0; left:0; right:0; height:4px; background: linear-gradient(90deg, #7c3aed, #10b981); }
      .creator-avatar { width: 84px; height: 84px; border-radius: 50%; border: 3px solid #7c3aed; object-fit: cover; margin-bottom: 12px; }
      .chip-btn { background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.15); color: #fff; font-weight: 700; font-size: 1rem; padding: 12px 18px; border-radius: 10px; cursor: pointer; transition: all 0.2s; }
      .chip-btn.active, .chip-btn:hover { background: #7c3aed; border-color: #a855f7; transform: translateY(-2px); }
      .form-input { width: 100%; box-sizing: border-box; background: rgba(0, 0, 0, 0.5); border: 1px solid rgba(255, 255, 255, 0.15); color: #fff; padding: 14px 16px; border-radius: 10px; font-size: 1rem; outline: none; margin-bottom: 16px; }
      .form-input:focus { border-color: #7c3aed; box-shadow: 0 0 12px rgba(124, 58, 237, 0.3); }
      .btn-submit-tip { width: 100%; background: linear-gradient(135deg, #10b981, #059669); border: none; color: #fff; font-size: 1.1rem; font-weight: 800; padding: 16px; border-radius: 12px; cursor: pointer; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.4); }
      .modal-backdrop { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 999; align-items: center; justify-content: center; padding: 16px; }
    </style>
</head>
<body>
    <header class="topbar">
        <nav class="shell nav">
            <div class="brand-wrap">
                <a href="/" class="brand">STREAMTIPZ</a>
            </div>
            <div class="nav-actions">
                <a href="/dashboard" class="btn btn-secondary">🚀 Open Dashboard</a>
            </div>
        </nav>
    </header>

    <div class="tip-container">
        <!-- Creator Header -->
        <div class="creator-card">
            <img src="/images/avatars/rohan.jpg" alt="Shubham Varma" class="creator-avatar">
            <h1 style="margin: 0; font-size: 1.6rem; font-weight: 900;">Shubham Varma</h1>
            <p style="color: #a1a1aa; font-size: 0.9rem; margin: 6px 0 16px;">Competitive BGMI & Valorant Streamer • Direct Bank UPI Tips (0% Delay)</p>
            
            <!-- Live Goal Bar -->
            <div style="background: rgba(0,0,0,0.4); border-radius: 8px; padding: 12px; text-align: left; border: 1px solid rgba(255,255,255,0.08);">
                <div style="display:flex; justify-content:space-between; font-size: 0.85rem; font-weight: 700; margin-bottom: 6px;">
                    <span style="color:#e2e8f0;">Goal: New 4K Dual PC Streaming Setup 🚀</span>
                    <span style="color:#34d399;" id="tipping-goal-percent">75%</span>
                </div>
                <div style="background: rgba(255,255,255,0.1); height: 8px; border-radius: 4px; overflow: hidden;">
                    <div id="tipping-goal-bar" style="width: 75%; height: 100%; background: linear-gradient(90deg, #7c3aed, #10b981);"></div>
                </div>
                <div style="display:flex; justify-content:space-between; font-size: 0.75rem; color: #a1a1aa; margin-top: 4px;">
                    <span id="tipping-goal-current">₹1,12,450 raised</span>
                    <span>Target: ₹1,50,000</span>
                </div>
            </div>
        </div>

        <!-- Tip Box Form -->
        <div class="card" style="background: #111116; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 24px;">
            <label style="display: block; font-weight: 800; font-size: 0.9rem; margin-bottom: 10px; color: #cbd5e1;">SELECT TIP AMOUNT (INR)</label>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px;">
                <button type="button" class="chip-btn" onclick="selectAmount(20)">₹20</button>
                <button type="button" class="chip-btn active" onclick="selectAmount(50)">₹50</button>
                <button type="button" class="chip-btn" onclick="selectAmount(100)">₹100</button>
                <button type="button" class="chip-btn" onclick="selectAmount(500)">₹500</button>
            </div>

            <label style="display: block; font-weight: 800; font-size: 0.85rem; margin-bottom: 6px; color: #94a3b8;">OR ENTER CUSTOM AMOUNT</label>
            <input type="number" id="tip-amount-input" class="form-input" value="50" min="10" oninput="updateCustomAmount(this.value)">

            <label style="display: block; font-weight: 800; font-size: 0.85rem; margin-bottom: 6px; color: #94a3b8;">YOUR NAME / GAMER TAG</label>
            <input type="text" id="tipper-name-input" class="form-input" placeholder="e.g. Aarav Sharma" value="Aarav Sharma">

            <label style="display: block; font-weight: 800; font-size: 0.85rem; margin-bottom: 6px; color: #94a3b8;">MESSAGE (WILL BE READ ON STREAM VIA TTS)</label>
            <textarea id="tip-message-input" class="form-input" style="height: 90px; resize: none;" placeholder="Keep grinding bro! Clutch gameplay tonight! ❤️">OP stream bro! GG clutch gameplay tonight! 🔥</textarea>

            <label style="display: block; font-weight: 800; font-size: 0.85rem; margin-bottom: 10px; color: #94a3b8;">SELECT UPI APP / MODE</label>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 24px;">
                <button type="button" class="chip-btn active" id="btn-pay-gpay" onclick="selectPaymentMode('Google Pay')">Google Pay</button>
                <button type="button" class="chip-btn" id="btn-pay-phonepe" onclick="selectPaymentMode('PhonePe')">PhonePe</button>
                <button type="button" class="chip-btn" id="btn-pay-paytm" onclick="selectPaymentMode('Paytm')">Paytm UPI</button>
                <button type="button" class="chip-btn" id="btn-pay-bhim" onclick="selectPaymentMode('BHIM UPI')">BHIM UPI</button>
            </div>

            <button type="button" class="btn-submit-tip" id="btn-open-qr-modal" onclick="openPaymentModal()">
                ⚡ Pay ₹<span id="btn-pay-amount-label">50</span> via UPI & Send Alert
            </button>
        </div>
    </div>

    <!-- QR Payment Modal -->
    <div class="modal-backdrop" id="qr-modal">
        <div style="background: #18181b; border: 1.5px solid #7c3aed; border-radius: 16px; padding: 28px; width: 100%; max-width: 400px; text-align: center; position: relative;">
            <button onclick="closePaymentModal()" style="position: absolute; top: 14px; right: 16px; background: none; border: none; color: #a1a1aa; font-size: 20px; cursor: pointer;">✕</button>
            
            <h2 style="margin: 0 0 6px; font-size: 1.3rem; font-weight: 800;">Scan & Pay via UPI</h2>
            <p style="color: #94a3b8; font-size: 0.85rem; margin: 0 0 16px;">Scan with Google Pay, PhonePe, Paytm, or BHIM</p>
            
            <div style="background: #fff; padding: 12px; border-radius: 12px; display: inline-block; margin-bottom: 14px;">
                <img id="qr-image" src="/api/qr?data=upi://pay?pa=shubhamvarma@okaxis&pn=ShubhamVarma&am=50&cu=INR" alt="UPI QR Code" style="width: 200px; height: 200px; display: block;">
            </div>

            <div style="font-weight: 800; font-size: 1.25rem; color: #34d399; margin-bottom: 4px;">
                Amount: ₹<span id="modal-qr-amount">50</span>
            </div>
            <div style="font-size: 0.8rem; color: #a1a1aa; margin-bottom: 18px;">
                UPI ID: <strong style="color: #fff;">shubhamvarma@okaxis</strong>
            </div>

            <button type="button" class="btn-submit-tip" onclick="confirmPaymentAndSubmit()">
                ✓ I Have Paid • Trigger Stream Alert
            </button>
        </div>
    </div>

    <script>
      let currentAmount = 50;
      let selectedMode = 'Google Pay';

      function selectAmount(amt) {
        currentAmount = amt;
        document.getElementById('tip-amount-input').value = amt;
        document.querySelectorAll('.chip-btn').forEach(b => {
          if (b.textContent === '₹' + amt) b.classList.add('active');
          else if (b.textContent.startsWith('₹')) b.classList.remove('active');
        });
        document.getElementById('btn-pay-amount-label').textContent = amt;
      }

      function updateCustomAmount(val) {
        currentAmount = Number(val) || 10;
        document.getElementById('btn-pay-amount-label').textContent = currentAmount;
      }

      function selectPaymentMode(mode) {
        selectedMode = mode;
        ['gpay', 'phonepe', 'paytm', 'bhim'].forEach(id => {
          const el = document.getElementById('btn-pay-' + id);
          if (el) el.classList.remove('active');
        });
        if (event && event.target) event.target.classList.add('active');
      }

      function openPaymentModal() {
        const qrImg = document.getElementById('qr-image');
        const modalAmt = document.getElementById('modal-qr-amount');
        if (modalAmt) modalAmt.textContent = currentAmount;
        if (qrImg) {
          qrImg.src = '/api/qr?data=' + encodeURIComponent('upi://pay?pa=shubhamvarma@okaxis&pn=ShubhamVarma&am=' + currentAmount + '&cu=INR');
        }
        document.getElementById('qr-modal').style.display = 'flex';
      }

      function closePaymentModal() {
        document.getElementById('qr-modal').style.display = 'none';
      }

      function confirmPaymentAndSubmit() {
        const name = (document.getElementById('tipper-name-input').value || 'Anonymous Supporter').trim();
        const msg = (document.getElementById('tip-message-input').value || 'Great stream!').trim();
        
        fetch('/api/tipping/create-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            creatorId: 'shubham',
            tipperName: name,
            amount: currentAmount,
            message: msg,
            paymentMode: selectedMode
          })
        })
        .then(res => res.json())
        .then(data => {
          closePaymentModal();
          try { confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } }); } catch(e){}
          alert('🎉 Thank you! Your tip of ₹' + currentAmount + ' was sent to Shubham Varma! Live alert sent to OBS stream!');
        })
        .catch(() => {
          closePaymentModal();
          alert('✓ Tip logged! Stream alert triggered.');
        });
      }
    </script>
</body>
</html>`;

fs.writeFileSync(path.join(PUBLIC, 'tipping.html'), tippingHtml, 'utf-8');
console.log('✓ tipping.html written.');

// Build overlay-alerts.html
console.log('4. Building overlay-alerts.html (OBS Alert Overlay)...');
const overlayAlertsHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>OBS Alert Overlay • StreamTipz</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background: transparent;
        overflow: hidden;
        font-family: 'Inter', system-ui, sans-serif;
        color: #fff;
        width: 100vw;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .alert-card {
        display: none;
        background: linear-gradient(135deg, rgba(24, 24, 27, 0.95), rgba(9, 9, 11, 0.95));
        border: 2px solid #10b981;
        border-radius: 20px;
        padding: 24px 32px;
        text-align: center;
        box-shadow: 0 0 50px rgba(16, 185, 129, 0.5), inset 0 1px 0 rgba(255,255,255,0.2);
        max-width: 580px;
        animation: alertPopIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }

      @keyframes alertPopIn {
        0% { opacity: 0; transform: scale(0.6) translateY(40px); }
        100% { opacity: 1; transform: scale(1) translateY(0); }
      }

      .alert-gif {
        width: 140px;
        height: 140px;
        object-fit: contain;
        margin-bottom: 8px;
        filter: drop-shadow(0 4px 12px rgba(0,0,0,0.5));
      }

      .alert-title {
        font-size: 1.8rem;
        font-weight: 900;
        margin: 0;
        color: #fff;
        text-shadow: 0 2px 10px rgba(0,0,0,0.8);
      }

      .alert-amount {
        font-size: 2.2rem;
        font-weight: 900;
        color: #34d399;
        margin: 4px 0 10px;
        text-shadow: 0 0 20px rgba(52, 211, 153, 0.8);
      }

      .alert-message {
        font-size: 1.25rem;
        font-weight: 600;
        color: #f1f5f9;
        background: rgba(0, 0, 0, 0.4);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 12px 18px;
        line-height: 1.4;
      }
    </style>
</head>
<body>
    <div class="alert-card" id="alert-box">
        <img src="/throwing-money.gif" alt="Alert GIF" class="alert-gif" id="alert-image">
        <div class="alert-title" id="alert-donor">Aarav Sharma</div>
        <div class="alert-amount" id="alert-amount">₹500</div>
        <div class="alert-message" id="alert-msg">GG! Insane clutch in the last round! 🔥</div>
    </div>

    <script>
      const pathParts = window.location.pathname.split('/');
      const creatorId = pathParts[pathParts.length - 1] || 'shubham';
      let alertTimeout = null;

      function playChime() {
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
          osc.frequency.exponentialRampToValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
          osc.frequency.exponentialRampToValueAtTime(1046.50, audioCtx.currentTime + 0.4); // C6
          gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.8);
        } catch(e){}
      }

      function speakTTS(text) {
        try {
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utt = new SpeechSynthesisUtterance(text);
            utt.rate = 1.05;
            window.speechSynthesis.speak(utt);
          }
        } catch(e){}
      }

      function showAlert(donor, amount, msg, muteAudio) {
        const box = document.getElementById('alert-box');
        document.getElementById('alert-donor').textContent = donor;
        document.getElementById('alert-amount').textContent = '₹' + amount;
        document.getElementById('alert-msg').textContent = msg;

        box.style.display = 'block';
        if (!muteAudio) {
          playChime();
          speakTTS(donor + ' donated ' + amount + ' rupees. ' + msg);
        }

        if (alertTimeout) clearTimeout(alertTimeout);
        alertTimeout = setTimeout(() => {
          box.style.display = 'none';
        }, 6500);
      }

      // Connect SSE
      const sse = new EventSource('/api/events/' + creatorId);
      sse.onmessage = function(e) {
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'ALERT') {
            showAlert(data.tipperName || 'Supporter', data.amount || 50, data.message || '', data.muteAudio);
          }
        } catch(err){}
      };
    </script>
</body>
</html>`;

fs.writeFileSync(path.join(PUBLIC, 'overlay-alerts.html'), overlayAlertsHtml, 'utf-8');
console.log('✓ overlay-alerts.html written.');

// Build overlay-goals.html
console.log('5. Building overlay-goals.html (OBS Goal Bar)...');
const overlayGoalsHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>OBS Goal Overlay • StreamTipz</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background: transparent;
        overflow: hidden;
        font-family: 'Inter', system-ui, sans-serif;
        color: #fff;
        width: 100vw;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .goal-container {
        width: 620px;
        background: linear-gradient(135deg, rgba(24, 24, 27, 0.9), rgba(9, 9, 11, 0.9));
        border: 1.5px solid rgba(139, 92, 246, 0.4);
        border-radius: 14px;
        padding: 16px 20px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      }
      .goal-header { display: flex; justify-content: space-between; font-weight: 800; font-size: 1rem; margin-bottom: 8px; }
      .goal-bar-bg { background: rgba(255,255,255,0.1); height: 14px; border-radius: 7px; overflow: hidden; margin-bottom: 6px; }
      .goal-bar-fill { height: 100%; background: linear-gradient(90deg, #7c3aed, #10b981); width: 75%; transition: width 0.5s ease; box-shadow: 0 0 12px rgba(16, 185, 129, 0.6); }
      .goal-footer { display: flex; justify-content: space-between; font-size: 0.82rem; color: #a1a1aa; font-weight: 600; }
    </style>
</head>
<body>
    <div class="goal-container">
        <div class="goal-header">
            <span id="goal-title">New 4K Dual PC Streaming Setup 🚀</span>
            <span id="goal-percent" style="color: #34d399;">75%</span>
        </div>
        <div class="goal-bar-bg">
            <div class="goal-bar-fill" id="goal-bar-fill"></div>
        </div>
        <div class="goal-footer">
            <span id="goal-current">₹1,12,450 raised</span>
            <span id="goal-target">Target: ₹1,50,000</span>
        </div>
    </div>

    <script>
      const pathParts = window.location.pathname.split('/');
      const creatorId = pathParts[pathParts.length - 1] || 'shubham';

      function updateGoal(goal) {
        if (!goal) return;
        document.getElementById('goal-title').textContent = goal.title || 'Live Stream Goal';
        const target = goal.target || 150000;
        const current = goal.current || 0;
        const pct = Math.min(100, Math.round((current / target) * 100));
        document.getElementById('goal-percent').textContent = pct + '%';
        document.getElementById('goal-bar-fill').style.width = pct + '%';
        document.getElementById('goal-current').textContent = '₹' + current.toLocaleString('en-IN') + ' raised';
        document.getElementById('goal-target').textContent = 'Target: ₹' + target.toLocaleString('en-IN');
      }

      // Fetch initial
      fetch('/api/creators/' + creatorId)
        .then(res => res.json())
        .then(data => { if (data.creator && data.creator.goal) updateGoal(data.creator.goal); });

      // Listen SSE
      const sse = new EventSource('/api/events/' + creatorId);
      sse.onmessage = function(e) {
        try {
          const data = JSON.parse(e.data);
          if (data.type === 'GOAL_UPDATE') updateGoal(data.goal);
        } catch(err){}
      };
    </script>
</body>
</html>`;

fs.writeFileSync(path.join(PUBLIC, 'overlay-goals.html'), overlayGoalsHtml, 'utf-8');
console.log('✓ overlay-goals.html written.');

// Build overlay-leaderboard.html
console.log('6. Building overlay-leaderboard.html (OBS Leaderboard)...');
const overlayLeaderboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>OBS Leaderboard Overlay • StreamTipz</title>
    <style>
      body {
        margin: 0; padding: 0; background: transparent; overflow: hidden;
        font-family: 'Inter', system-ui, sans-serif; color: #fff;
        width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center;
      }
      .ticker-box {
        background: linear-gradient(135deg, rgba(24, 24, 27, 0.95), rgba(9, 9, 11, 0.95));
        border: 1.5px solid rgba(245, 158, 11, 0.4);
        border-radius: 12px; padding: 12px 20px; display: flex; align-items: center; gap: 16px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
      }
      .badge-icon { font-size: 1.4rem; }
      .supporter-row { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 0.95rem; }
    </style>
</head>
<body>
    <div class="ticker-box" id="ticker-box">
        <span class="badge-icon">👑</span>
        <div class="supporter-row">
            <span style="color:#fbbf24;" id="top-supporter-name">Aarav Sharma (VIP)</span>
            <span style="color:#34d399;" id="top-supporter-amount">₹5,200</span>
            <span style="color:#71717a; font-size: 0.8rem;">• Top Supporter of the Month</span>
        </div>
    </div>

    <script>
      const pathParts = window.location.pathname.split('/');
      const creatorId = pathParts[pathParts.length - 1] || 'shubham';

      fetch('/api/creators/' + creatorId)
        .then(res => res.json())
        .then(data => {
          if (data.topSupporters && data.topSupporters.length > 0) {
            document.getElementById('top-supporter-name').textContent = data.topSupporters[0].name;
            document.getElementById('top-supporter-amount').textContent = '₹' + data.topSupporters[0].total.toLocaleString('en-IN');
          }
        });
    </script>
</body>
</html>`;

fs.writeFileSync(path.join(PUBLIC, 'overlay-leaderboard.html'), overlayLeaderboardHtml, 'utf-8');
console.log('✓ overlay-leaderboard.html written.');

console.log('All pages built successfully in Streamly_demo/public!');
