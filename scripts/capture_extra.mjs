import fs from 'fs';
import path from 'path';

const BRIDGE_URL = 'http://127.0.0.1:10086/command';
const SESSION = 'streamly-clean-audit';
const ARTIFACT_DIR = 'C:\\Users\\Pratik\\.gemini\\antigravity\\brain\\4ec1edb1-c54e-41ab-b148-7c6b1875aac1\\clean_studio_screenshots';

async function run() {
  // Navigate to Overview
  await fetch(BRIDGE_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      action: 'evaluate',
      session: SESSION,
      code: `(() => {
        const b = Array.from(document.querySelectorAll('button, a')).find(el => el.textContent && el.textContent.includes('Highlights'));
        if (b) b.click();
        return { clicked: true };
      })()`
    })
  });
  await new Promise(r => setTimeout(r, 1500));
  const res = await fetch(BRIDGE_URL, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ action: 'screenshot', session: SESSION })
  }).then(r => r.json());

  if (res.data?.path) {
    fs.copyFileSync(res.data.path, path.join(ARTIFACT_DIR, '05_highlights_tab.png'));
    console.log('Saved 05_highlights_tab.png');
  }
}
run();
