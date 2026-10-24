import fs from "fs";
import path from "path";

const BRIDGE_URL = "http://127.0.0.1:10086/command";
const SESSION_NAME = "streamly-clean-audit";
const ARTIFACT_DIR = "C:\\Users\\Pratik\\.gemini\\antigravity\\brain\\4ec1edb1-c54e-41ab-b148-7c6b1875aac1\\clean_studio_screenshots";

if (!fs.existsSync(ARTIFACT_DIR)) {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
}

async function cmd(action, params = {}) {
  const payload = { action, session: SESSION_NAME, ...params };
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

async function main() {
  console.log("=== 1. Launching Dashboard in Kimi WebBridge ===");
  const nav = await cmd("navigate", { url: "http://localhost:3000/dashboard" });
  console.log("Navigated:", nav.ok);
  await sleep(3000);

  console.log("=== 2. Evaluating Light Studio Elements ===");
  const lightEval = await cmd("evaluate", {
    code: `
      (() => {
        const bodyBg = window.getComputedStyle(document.body).backgroundColor;
        const hasNextDevButton = !!document.querySelector('[data-nextjs-dev-tools-button]') || !!document.querySelector('nextjs-portal');
        const sidebarButtons = Array.from(document.querySelectorAll('aside button, [data-sidebar] button, nav button')).map(b => b.textContent?.trim()).filter(Boolean);
        const duplicateHeaderTabs = !!document.querySelector('header button:has(svg.lucide-film)');
        const logoSvg = !!document.querySelector('svg[viewBox="0 0 32 32"]');
        return JSON.stringify({ bodyBg, hasNextDevButton, sidebarButtons, duplicateHeaderTabs, logoSvg });
      })()
    `
  });
  console.log("Light Studio Evaluation:", lightEval.data?.value);

  console.log("=== 3. Capturing Light Mode Screenshot ===");
  const ss1 = await cmd("screenshot");
  if (ss1.data && ss1.data.path) {
    fs.copyFileSync(ss1.data.path, path.join(ARTIFACT_DIR, "01_light_overview.png"));
    console.log("Saved 01_light_overview.png from", ss1.data.path);
  }

  console.log("=== 4. Clicking Theme Toggle (Switch to Dark Mode) ===");
  await cmd("evaluate", {
    code: `
      (() => {
        const toggleBtn = document.querySelector('button[aria-label*="theme"], button[title*="theme"], button:has(svg.lucide-moon), button:has(svg.lucide-sun)');
        if (toggleBtn) {
          toggleBtn.click();
          return JSON.stringify({ clicked: true });
        }
        return JSON.stringify({ clicked: false });
      })()
    `
  });
  await sleep(2000);

  const darkEval = await cmd("evaluate", {
    code: `
      (() => {
        const isDark = document.documentElement.classList.contains('dark');
        const bodyBg = window.getComputedStyle(document.body).backgroundColor;
        return JSON.stringify({ isDark, bodyBg });
      })()
    `
  });
  console.log("Dark Mode Evaluation:", darkEval.data?.value);

  console.log("=== 5. Capturing Dark Mode Screenshot ===");
  const ss2 = await cmd("screenshot");
  if (ss2.data && ss2.data.path) {
    fs.copyFileSync(ss2.data.path, path.join(ARTIFACT_DIR, "02_dark_overview.png"));
    console.log("Saved 02_dark_overview.png from", ss2.data.path);
  }

  console.log("=== 6. Navigating to Clipper Tab ===");
  await cmd("evaluate", {
    code: `
      (() => {
        const clipperBtn = Array.from(document.querySelectorAll('button, a')).find(el => el.textContent && el.textContent.includes('Clipper'));
        if (clipperBtn) {
          clipperBtn.click();
          return JSON.stringify({ clicked: true });
        }
        return JSON.stringify({ clicked: false });
      })()
    `
  });
  await sleep(2000);

  const ss3 = await cmd("screenshot");
  if (ss3.data && ss3.data.path) {
    fs.copyFileSync(ss3.data.path, path.join(ARTIFACT_DIR, "03_dedicated_clipper.png"));
    console.log("Saved 03_dedicated_clipper.png from", ss3.data.path);
  }

  console.log("=== 7. Navigating to Alerts Tab ===");
  await cmd("evaluate", {
    code: `
      (() => {
        const alertsBtn = Array.from(document.querySelectorAll('button, a')).find(el => el.textContent && el.textContent.includes('Alerts'));
        if (alertsBtn) {
          alertsBtn.click();
          return JSON.stringify({ clicked: true });
        }
        return JSON.stringify({ clicked: false });
      })()
    `
  });
  await sleep(2000);

  const ss4 = await cmd("screenshot");
  if (ss4.data && ss4.data.path) {
    fs.copyFileSync(ss4.data.path, path.join(ARTIFACT_DIR, "04_dedicated_alerts.png"));
    console.log("Saved 04_dedicated_alerts.png from", ss4.data.path);
  }

  console.log("=== 8. Testing Real Connection Endpoints ===");
  const livezRes = await fetch("http://localhost:3000/api/health/liveness");
  const readyzRes = await fetch("http://localhost:3000/api/health/readiness");
  const livezJson = await livezRes.json();
  const readyzJson = await readyzRes.json();
  console.log("/livez status:", livezRes.status, livezJson);
  console.log("/readyz status:", readyzRes.status, readyzJson);

  const ssrfTestRes = await fetch("http://localhost:3000/api/stream/connect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ streamUrl: "http://169.254.169.254/latest/meta-data" }),
  });
  const ssrfJson = await ssrfTestRes.json();
  console.log("SSRF Defense test status:", ssrfTestRes.status, ssrfJson);

  console.log("=== 9. Switching Back to Light Mode ===");
  await cmd("evaluate", {
    code: `
      (() => {
        const toggleBtn = document.querySelector('button[aria-label*="theme"], button[title*="theme"], button:has(svg.lucide-moon), button:has(svg.lucide-sun)');
        if (toggleBtn) {
          toggleBtn.click();
          return JSON.stringify({ clicked: true });
        }
        return JSON.stringify({ clicked: false });
      })()
    `
  });
  await sleep(1000);

  console.log("All WebBridge verification actions completed successfully!");
}

main().catch((err) => {
  console.error("WebBridge Verification Error:", err);
  process.exit(1);
});
