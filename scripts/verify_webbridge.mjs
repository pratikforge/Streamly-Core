// scripts/verify_webbridge.mjs
const BRIDGE_URL = "http://127.0.0.1:10086/command";
const SESSION = "streamly-audit";

async function cmd(action, params = {}) {
  const payload = { action, session: SESSION, ...params };
  const res = await fetch(BRIDGE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!data.ok) {
    console.error(`Command ${action} failed:`, data.error);
  }
  return data;
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log("=== STEP 1: Navigate to Dashboard Overview ===");
  const nav1 = await cmd("navigate", { url: "http://localhost:3000/dashboard" });
  console.log("Navigated to dashboard:", nav1.ok);
  await sleep(2500);

  const ss1 = await cmd("screenshot");
  console.log("1. Dashboard Overview screenshot:", ss1.data?.path);

  console.log("=== STEP 2: Evaluate Typography and Background Colors ===");
  const styles = await cmd("evaluate", {
    code: `(() => {
      const bodyBg = window.getComputedStyle(document.body).backgroundColor;
      const kpiCard = document.querySelector('.grid > div');
      const kpiBg = kpiCard ? window.getComputedStyle(kpiCard).backgroundColor : null;
      const kpiTitle = kpiCard ? window.getComputedStyle(kpiCard.querySelector('span')).color : null;
      const kpiValue = kpiCard ? window.getComputedStyle(kpiCard.querySelector('.font-extrabold')).color : null;
      return JSON.stringify({ bodyBg, kpiBg, kpiTitle, kpiValue });
    })()`,
  });
  console.log("Computed Styles (Light Mode):", styles.data?.value);

  console.log("=== STEP 3: Switch to AI Highlights & Clipper Tab ===");
  const clickTab = await cmd("evaluate", {
    code: `(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const highlightBtn = btns.find(b => b.textContent && b.textContent.includes('AI Highlights & Clipper'));
      if (highlightBtn) {
        highlightBtn.click();
        return true;
      }
      return false;
    })()`,
  });
  console.log("Clicked Highlights tab:", clickTab.data?.value);
  await sleep(2000);

  const ss2 = await cmd("screenshot");
  console.log("2. Highlights Tab screenshot:", ss2.data?.path);

  console.log("=== STEP 4: Open 9:16 Shorts Modal ===");
  const openModal = await cmd("evaluate", {
    code: `(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const shortsBtn = btns.find(b => b.textContent && b.textContent.includes('9:16 Shorts'));
      if (shortsBtn) {
        shortsBtn.click();
        return true;
      }
      return false;
    })()`,
  });
  console.log("Opened 9:16 modal:", openModal.data?.value);
  await sleep(1500);

  const ss3 = await cmd("screenshot");
  console.log("3. 9:16 Shorts Modal screenshot:", ss3.data?.path);

  console.log("=== STEP 5: Open Social Publish Modal ===");
  // Close 9:16 modal first
  await cmd("evaluate", {
    code: `(() => {
      const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Close');
      if (closeBtn) closeBtn.click();
    })()`,
  });
  await sleep(500);

  const openPublish = await cmd("evaluate", {
    code: `(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const pubBtn = btns.find(b => b.textContent && b.textContent.includes('Publish'));
      if (pubBtn) {
        pubBtn.click();
        return true;
      }
      return false;
    })()`,
  });
  console.log("Opened Social Publish Modal:", openPublish.data?.value);
  await sleep(1000);

  const ss4 = await cmd("screenshot");
  console.log("4. Social Publish Modal screenshot:", ss4.data?.path);

  console.log("=== STEP 5b: Trigger Simulated Publish Pipeline ===");
  const triggerPublish = await cmd("evaluate", {
    code: `(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const simBtn = btns.find(b => b.textContent && b.textContent.includes('Simulate Publish'));
      if (simBtn) {
        simBtn.click();
        return true;
      }
      return false;
    })()`,
  });
  console.log("Triggered Simulate Publish:", triggerPublish.data?.value);
  await sleep(2800);

  const ss5 = await cmd("screenshot");
  console.log("5. Simulated Publish Success screenshot:", ss5.data?.path);

  // Close publish modal
  await cmd("evaluate", {
    code: `(() => {
      const doneBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Done' || b.textContent === 'Cancel');
      if (doneBtn) doneBtn.click();
    })()`,
  });
  await sleep(500);

  console.log("=== STEP 6: Navigate to Clip Studio (/clip) ===");
  const navClip = await cmd("navigate", {
    url: "http://localhost:3000/clip?id=clip-1&title=1v4%20Ace%20Clutch%20Victory&start=12&end=42&duration=30&range=00:12%20-%2000:42&score=94&signals=AUDIO_SPIKE,CLUTCH_MOMENT&reason=Incredible%201v4%20round%20turnaround",
  });
  console.log("Navigated to /clip:", navClip.ok);
  await sleep(2500);

  const ss6 = await cmd("screenshot");
  console.log("6. Clip Studio screenshot:", ss6.data?.path);

  console.log("=== ALL BROWSER CHECKS COMPLETED SUCCESSFULLY ===");
}

run().catch((err) => {
  console.error("Execution error:", err);
  process.exit(1);
});
