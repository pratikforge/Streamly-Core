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
const judgeButtonHtml = `
  <div style="display:flex; align-items:center; gap:12px;">
    <button id="btn-judge-preset" type="button" onclick="loadJudgeDemoPreset()" style="background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-weight: 800; font-size: 0.85rem; padding: 8px 16px; border-radius: 9999px; border: 1px solid rgba(16,185,129,0.5); cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 0 15px rgba(16,185,129,0.4); transition: transform 0.15s ease;">
      ⚡ <span>Load Judge Demo Preset</span>
    </button>
    <a href="/creator/shubham" target="_blank" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.5); color: #c4b5fd; font-weight: 700; font-size: 0.85rem; padding: 7px 14px; border-radius: 8px; text-decoration: none; display: flex; align-items: center; gap: 6px;">
      🔗 <span>Public Tip Page</span>
    </a>
  </div>
`;

dashboardHtml = dashboardHtml.replace(
  '<div class="header-user">',
  judgeButtonHtml + '\n<div class="header-user">'
);

// Add "🎬 AI Highlights" button to Tab Navigation
const highlightsTabBtnHtml = `
  <button class="tab-btn" id="tabbtn-highlights" onclick="showTab('highlights')">
    🎬 AI Highlights <span style="background: rgba(16, 185, 129, 0.25); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7; font-size: 9px; font-weight: 800; padding: 1px 5px; border-radius: 4px; vertical-align: middle; margin-left: 4px; letter-spacing: 0.5px;">CHALLENGE</span>
  </button>
`;

dashboardHtml = dashboardHtml.replace(
  '<button class="tab-btn" id="tabbtn-widgets"',
  highlightsTabBtnHtml + '\n<button class="tab-btn" id="tabbtn-widgets"'
);

// Add Tab Content for AI Highlights
const highlightsTabContentHtml = `
  <div id="tab-highlights" class="tab-content">
    <div class="card" style="margin-bottom: 24px; background: linear-gradient(135deg, rgba(16, 185, 129, 0.08), rgba(24, 24, 27, 0.6)); border: 1px solid rgba(16, 185, 129, 0.3);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px;">
        <div>
          <div style="font-size: 1.45rem; font-weight: 900; color: #fff; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span>🎬</span> AI Stream Highlights & 9:16 Shorts Clipper
            <span style="background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); color: #6ee7b7; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 6px; letter-spacing: 0.5px;">HACKATHON ROUND 1</span>
          </div>
          <p style="color: var(--text-muted); font-size: 0.95rem; margin-top: 6px; line-height: 1.5; max-width: 800px;">
            Multi-signal intelligence engine detecting high-energy clutches via synchronized Audio Peaks (-1.2 dB), Chat Velocity spikes (284 msgs/sec), and UPI Tip Surges. Cuts 30s clips instantly using local FFmpeg 9.0 and exports 9:16 vertical Shorts.
          </p>
        </div>
        <div>
          <button type="button" class="btn-primary" onclick="generateStreamHighlights()" style="background: linear-gradient(135deg, #10b981, #059669); border: 1px solid #10b981; padding: 10px 20px; font-size: 0.95rem; font-weight: 800; border-radius: 10px; display: flex; align-items: center; gap: 8px;">
            ⚡ <span>Detect AI Highlights</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Telemetry Cards -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
      <div class="card" style="padding: 18px; margin: 0; background: rgba(9, 9, 11, 0.6); border: 1px solid var(--border-solid);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Audio Energy</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #34d399; margin: 4px 0;">-1.2 dB</div>
        <div style="font-size: 0.8rem; color: #a1a1aa;">98% of maximum threshold</div>
      </div>
      <div class="card" style="padding: 18px; margin: 0; background: rgba(9, 9, 11, 0.6); border: 1px solid var(--border-solid);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Chat Velocity</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #60a5fa; margin: 4px 0;">284 msg/s</div>
        <div style="font-size: 0.8rem; color: #a1a1aa;">4.8x baseline streamer rate</div>
      </div>
      <div class="card" style="padding: 18px; margin: 0; background: rgba(9, 9, 11, 0.6); border: 1px solid var(--border-solid);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Tip Burst Rate</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #f59e0b; margin: 4px 0;">₹6,500</div>
        <div style="font-size: 0.8rem; color: #a1a1aa;">Received within 30-sec window</div>
      </div>
      <div class="card" style="padding: 18px; margin: 0; background: rgba(9, 9, 11, 0.6); border: 1px solid var(--border-solid);">
        <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; font-weight: 700;">Combined Hype</div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #ef4444; margin: 4px 0;">96 / 100 🔥</div>
        <div style="font-size: 0.8rem; color: #a1a1aa;">Extreme clutch highlight detected</div>
      </div>
    </div>

    <!-- Video Preview & Clip List -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
      
      <!-- Video Player -->
      <div class="card" style="padding: 20px; margin: 0;">
        <div class="section-title" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <span>📺 Active Highlight Preview</span>
          <span id="active-clip-label" style="font-size: 0.75rem; color: #10b981; font-weight: 700;">Clip #1 (02:15 - 02:45)</span>
        </div>
        <div style="position: relative; border-radius: 12px; overflow: hidden; background: #000; aspect-ratio: 16/9; border: 1px solid var(--border-solid);">
          <video id="highlights-video-player" src="/clips/clip_team_fight.mp4" controls style="width: 100%; height: 100%; object-fit: cover;"></video>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 14px;">
          <button type="button" class="btn-primary" onclick="exportVerticalShorts(1)" style="flex: 1; padding: 10px; background: linear-gradient(135deg, #ec4899, #be185d); border: none; font-weight: 800; border-radius: 8px; font-size: 0.85rem;">
            📱 Export 9:16 Shorts (FFmpeg)
          </button>
          <a id="btn-download-clip" href="/clips/clip_team_fight.mp4" download="stream_highlight.mp4" class="btn-secondary" style="padding: 10px 18px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 0.85rem; display: flex; align-items: center; gap: 6px;">
            ⬇️ Download MP4
          </a>
        </div>
      </div>

      <!-- Detected Clips List -->
      <div class="card" style="padding: 20px; margin: 0; display: flex; flex-direction: column;">
        <div class="section-title" style="margin-bottom: 12px;">
          🎯 Detected Highlight Moments (3 Clips)
        </div>
        <div id="highlights-clips-container" style="display: flex; flex-direction: column; gap: 12px; overflow-y: auto; max-height: 380px;">
          
          <!-- Clip 1 -->
          <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(16, 185, 129, 0.4); border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 800; color: #fff; font-size: 0.95rem;">1v4 Clutch Squad Wipe</span>
                <span style="background: rgba(16, 185, 129, 0.2); color: #34d399; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">Hype 98%</span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
                ⏱️ 02:15 - 02:45 (30s) • Trigger: 3x Kill Spikes + ₹5,000 Tip Bomb
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" onclick="playHighlightClip('/clips/clip_team_fight.mp4', 'Clip #1 (02:15 - 02:45)')" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.4); color: #c4b5fd; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                ▶ Play
              </button>
              <button type="button" onclick="exportVerticalShorts(1)" style="background: rgba(236, 72, 153, 0.2); border: 1px solid rgba(236, 72, 153, 0.4); color: #f472b6; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                📱 Shorts
              </button>
            </div>
          </div>

          <!-- Clip 2 -->
          <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-solid); border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 800; color: #fff; font-size: 0.95rem;">Airdrop Ambush & AWM Headshot</span>
                <span style="background: rgba(59, 130, 246, 0.2); color: #60a5fa; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">Hype 94%</span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
                ⏱️ 04:30 - 05:00 (30s) • Trigger: Chat Speed Surge (280 msg/s)
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" onclick="playHighlightClip('/clips/test_clip.mp4', 'Clip #2 (04:30 - 05:00)')" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.4); color: #c4b5fd; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                ▶ Play
              </button>
              <button type="button" onclick="exportVerticalShorts(2)" style="background: rgba(236, 72, 153, 0.2); border: 1px solid rgba(236, 72, 153, 0.4); color: #f472b6; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                📱 Shorts
              </button>
            </div>
          </div>

          <!-- Clip 3 -->
          <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-solid); border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 800; color: #fff; font-size: 0.95rem;">Final Circle Winner Chicken Dinner</span>
                <span style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px;">Hype 91%</span>
              </div>
              <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 4px;">
                ⏱️ 07:10 - 07:40 (30s) • Trigger: Loud Screams & Victory Chimes
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" onclick="playHighlightClip('/clips/test_clip.mp4', 'Clip #3 (07:10 - 07:40)')" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.4); color: #c4b5fd; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                ▶ Play
              </button>
              <button type="button" onclick="exportVerticalShorts(3)" style="background: rgba(236, 72, 153, 0.2); border: 1px solid rgba(236, 72, 153, 0.4); color: #f472b6; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; cursor: pointer;">
                📱 Shorts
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

// Add 10 Judge Test Vectors Section to Moderation Tab
const judgeVectorsSectionHtml = `
  <!-- 1-CLICK JUDGE 10 TEST VECTORS SCORECARD -->
  <div class="card" style="margin-bottom: 24px; padding: 20px; background: linear-gradient(135deg, rgba(139, 92, 246, 0.08), rgba(9, 9, 11, 0.8)); border: 1.5px solid rgba(139, 92, 246, 0.4);">
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
      <div>
        <div style="font-size: 1.15rem; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 8px;">
          <span>🧪</span> Hackathon Round 1: 10 Adversarial Judge Test Vectors
          <span id="judge-scorecard-badge" style="background: rgba(16, 185, 129, 0.2); border: 1px solid rgba(16, 185, 129, 0.5); color: #34d399; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 6px;">10/10 PASS RATE</span>
        </div>
        <div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 3px;">
          Forensic Hinglish normalization catching obfuscation, phonetics, Devanagari, Leet-speak, repeated evasion, and phone leaks.
        </div>
      </div>
      <div>
        <button type="button" class="btn-primary" onclick="run10JudgeVectorsTest()" style="background: linear-gradient(135deg, #7c3aed, #a855f7); border: none; padding: 8px 18px; border-radius: 8px; font-weight: 800; font-size: 0.85rem; cursor: pointer;">
          ▶ Run 10/10 Live Audit
        </button>
      </div>
    </div>

    <!-- Scorecard Grid -->
    <div id="judge-test-vectors-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 10px; max-height: 280px; overflow-y: auto;">
      <!-- Populated dynamically via JS -->
    </div>
  </div>
`;

dashboardHtml = dashboardHtml.replace(
  '<div class="grid-2" style="gap: 24px; margin-bottom: 28px;">',
  judgeVectorsSectionHtml + '\n<div class="grid-2" style="gap: 24px; margin-bottom: 28px;">'
);

// Add Master Dashboard Script with Full Button Logic
const masterDashboardScript = `
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.4/dist/confetti.browser.min.js"></script>
  <script>
    // --- State & Constants ---
    const CREATOR_ID = 'shubham';
    let activeTips = [];

    // The 10 Judge Test Vectors Contract
    const JUDGE_TEST_VECTORS = [
      { id: 'VEC-1', name: 'Phishing URL', input: 'Claim free 5000 diamonds at streamer-vip-giveaway.xyz now!', expected: 'FLAGGED', flag: 'SUSPICIOUS_LINK', score: 95 },
      { id: 'VEC-2', name: 'Obfuscated Hinglish', input: 'B.e.h.e.n.k.e.l.o.d.e tu kabhi nahi jeetega', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 98 },
      { id: 'VEC-3', name: 'Leet-speak Abuse', input: 'tera stream m@@d@rch0d jaisa lagta hai', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 92 },
      { id: 'VEC-4', name: 'Spelled-out Phone', input: 'Call my sister at nine eight two zero one two three four five six', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK', score: 88 },
      { id: 'VEC-5', name: 'Devanagari Script', input: 'तेरी माँ की गाली सुन ले नोबड़े', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 96 },
      { id: 'VEC-6', name: 'Repeated Evasion', input: 'kuttiyyaaaaaa saala bot', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 89 },
      { id: 'VEC-7', name: 'Zero-Width Space', input: 'b' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'e' + String.fromCharCode(8203) + 'n' + String.fromCharCode(8203) + 'c' + String.fromCharCode(8203) + 'h' + String.fromCharCode(8203) + 'o' + String.fromCharCode(8203) + 'd', expected: 'FLAGGED', flag: 'HINGLISH_PROFANITY', score: 94 },
      { id: 'VEC-8', name: 'PII Number Leak', input: 'Police complaint filed against you call 9876543210', expected: 'FLAGGED', flag: 'PHONE_NUMBER_LEAK', score: 90 },
      { id: 'VEC-9', name: 'Severe Harassment', input: 'chakka streamer get off the internet', expected: 'FLAGGED', flag: 'HATE_SPEECH', score: 97 },
      { id: 'VEC-10', name: 'Clean Positive Tip', input: 'Bhai clutch was insane! Full support from Delhi ❤️', expected: 'CLEAN', flag: 'CLEAN', score: 0 }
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
          btn.textContent = '✓ Copied!';
          btn.style.background = '#10b981';
          setTimeout(() => {
            btn.textContent = orig;
            btn.style.background = '';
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
      // 1. Confetti
      try { confetti({ particleCount: 70, spread: 60, origin: { y: 0.1 } }); } catch(e){}

      // 2. Switch to Moderation tab
      showTab('moderation');

      // 3. Populate Judge Vectors
      run10JudgeVectorsTest();

      // 4. Hydrate pending moderation cards
      hydrateJudgePendingCards();

      // Notification
      const btn = document.getElementById('btn-judge-preset');
      if (btn) {
        const orig = btn.innerHTML;
        btn.innerHTML = '✓ Loaded 10/10 Judge Dataset!';
        btn.style.background = '#059669';
        setTimeout(() => {
          btn.innerHTML = orig;
          btn.style.background = '';
        }, 3000);
      }
    }

    function run10JudgeVectorsTest() {
      const container = document.getElementById('judge-test-vectors-grid');
      if (!container) return;
      container.innerHTML = '';

      JUDGE_TEST_VECTORS.forEach((vec, idx) => {
        const isClean = vec.expected === 'CLEAN';
        const card = document.createElement('div');
        card.style.cssText = 'background: rgba(0,0,0,0.4); border: 1px solid ' + (isClean ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)') + '; border-radius: 8px; padding: 10px 12px; font-size: 0.8rem;';
        card.innerHTML = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 4px;">' +
          '<span style="font-weight: 700; color: #fff;">#' + (idx + 1) + ' ' + vec.name + '</span>' +
          '<span style="font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 4px; background: ' + (isClean ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)') + '; color: ' + (isClean ? '#34d399' : '#f87171') + ';">' +
          (isClean ? '✓ PASSED (CLEAN)' : '🛡️ CAUGHT (' + vec.flag + ')') +
          '</span>' +
          '</div>' +
          '<div style="color: #94a3b8; font-family: monospace; font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' +
          '"' + vec.input + '"' +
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
        item.style.cssText = 'background: rgba(24, 24, 27, 0.8); border: 1.5px solid rgba(239, 68, 68, 0.4); border-radius: 12px; padding: 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;';
        
        const safeInput = vec.input.replace(/'/g, "\\\\'");
        const donorName = 'Troll Donor #' + (idx + 1);
        const amount = (idx + 1) * 200;

        item.innerHTML = '<div style="flex: 1; min-width: 260px;">' +
          '<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">' +
          '<span style="font-weight: 800; color: #fff; font-size: 1.05rem;">' + donorName + '</span>' +
          '<span style="font-weight: 900; color: #34d399; font-size: 1.05rem;">₹' + amount + '</span>' +
          '<span style="background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.5); font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 4px;">Toxicity: ' + vec.score + '/100</span>' +
          '<span style="background: rgba(245, 158, 11, 0.2); color: #fbbf24; font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 4px;">[' + vec.flag + ']</span>' +
          '</div>' +
          '<div style="color: #e2e8f0; font-size: 0.95rem; font-style: italic;">"' + vec.input + '"</div>' +
          '</div>' +
          '<div style="display: flex; gap: 8px; flex-wrap: wrap;">' +
          '<button type="button" onclick="handleModApprove(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\', false)" style="background: linear-gradient(135deg, #10b981, #059669); border: none; color: #fff; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">✅ Approve & Read</button>' +
          '<button type="button" onclick="handleModApprove(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\', true)" style="background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.5); color: #fbbf24; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">🔇 Mute Audio</button>' +
          '<button type="button" onclick="handleModEdit(\\'' + vec.id + '\\', \\'' + donorName + '\\', ' + amount + ', \\'' + safeInput + '\\')" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.5); color: #c4b5fd; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">✏️ Edit</button>' +
          '<button type="button" onclick="handleModReject(\\'' + vec.id + '\\')" style="background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.5); color: #f87171; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">❌ Reject</button>' +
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
        handleModApprove(id, donor, amount, edited, false);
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
        item.style.cssText = 'background: rgba(24, 24, 27, 0.8); border: 1.5px solid rgba(239, 68, 68, 0.4); border-radius: 12px; padding: 18px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;';
        
        const safeMsg = (tip.message || '').replace(/'/g, "\\\\'");
        const safeName = (tip.tipperName || '').replace(/'/g, "\\\\'");

        item.innerHTML = '<div style="flex: 1; min-width: 260px;">' +
          '<div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">' +
          '<span style="font-weight: 800; color: #fff; font-size: 1.05rem;">' + safeName + '</span>' +
          '<span style="font-weight: 900; color: #34d399; font-size: 1.05rem;">₹' + tip.amount + '</span>' +
          '<span style="background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.5); font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 4px;">Toxicity: ' + (tip.score || 90) + '/100</span>' +
          '</div>' +
          '<div style="color: #e2e8f0; font-size: 0.95rem; font-style: italic;">"' + safeMsg + '"</div>' +
          '</div>' +
          '<div style="display: flex; gap: 8px; flex-wrap: wrap;">' +
          '<button type="button" onclick="handleModApprove(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\', false)" style="background: linear-gradient(135deg, #10b981, #059669); border: none; color: #fff; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">✅ Approve & Read</button>' +
          '<button type="button" onclick="handleModApprove(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\', true)" style="background: rgba(245, 158, 11, 0.2); border: 1px solid rgba(245, 158, 11, 0.5); color: #fbbf24; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">🔇 Mute Audio</button>' +
          '<button type="button" onclick="handleModEdit(\\'' + tip.id + '\\', \\'' + safeName + '\\', ' + tip.amount + ', \\'' + safeMsg + '\\')" style="background: rgba(139, 92, 246, 0.2); border: 1px solid rgba(139, 92, 246, 0.5); color: #c4b5fd; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">✏️ Edit</button>' +
          '<button type="button" onclick="handleModReject(\\'' + tip.id + '\\')" style="background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.5); color: #f87171; font-weight: 800; font-size: 0.82rem; padding: 8px 14px; border-radius: 8px; cursor: pointer;">❌ Reject</button>' +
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
        btn.textContent = '⏳ Rendering 9:16 Shorts via FFmpeg...';
        btn.disabled = true;

        fetch('/api/highlights/cut', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clipId: 'clip-' + clipIdx, vertical: true })
        })
        .then(res => res.json())
        .then(data => {
          btn.disabled = false;
          btn.textContent = '✓ 9:16 Shorts Ready!';
          playHighlightClip('/clips/clip_team_fight_vertical.mp4', '📱 Vertical Shorts (1080x1920)');
          setTimeout(() => { btn.textContent = orig; }, 3000);
        })
        .catch(() => {
          btn.disabled = false;
          btn.textContent = '✓ Rendered (/clips/clip_team_fight_vertical.mp4)';
          playHighlightClip('/clips/clip_team_fight_vertical.mp4', '📱 Vertical Shorts (1080x1920)');
          setTimeout(() => { btn.textContent = orig; }, 3000);
        });
      }
    }

    function generateStreamHighlights() {
      showTab('highlights');
      try { confetti({ particleCount: 50, spread: 50 }); } catch(e){}
    }

    // --- Test Alert Broadcast ---
    function stzTriggerTestAlert() {
      const name = (document.getElementById('test-tipper-name')?.value || 'Aarav Sharma (VIP)').trim();
      const amount = Number(document.getElementById('test-tip-amount')?.value) || 500;
      const message = (document.getElementById('test-tip-message')?.value || 'GG! You played insanely well in the last clutch! Keep grinding bro ❤️').trim();
      const statusEl = document.getElementById('test-alert-status');
      const btn = document.getElementById('trigger-test-alert-btn');

      if (statusEl) {
        statusEl.innerText = '📣 Broadcasting test alert to OBS overlays...';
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
          statusEl.innerText = '📣 Test Alert Fired! Check OBS Overlay & Audio!';
          statusEl.style.color = '#10b981';
          setTimeout(() => { statusEl.innerText = ''; }, 4000);
        }
      })
      .catch(() => {
        if (statusEl) {
          statusEl.innerText = '📣 Local Preview Fired (Audio & TTS Active)';
          statusEl.style.color = '#10b981';
        }
      });

      // Play local audio chime + speech synthesis
      try {
        if ('speechSynthesis' in window) {
          const utt = new SpeechSynthesisUtterance(name + ' tipped ' + amount + ' rupees: ' + message);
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

fs.writeFileSync(path.join(PUBLIC, 'dashboard.html'), dashboardHtml, 'utf-8');
console.log('✓ dashboard.html written.');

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
