// scripts/inspect_clip.mjs
const BRIDGE_URL = "http://127.0.0.1:10086/command";
const SESSION = "streamly-audit";

async function main() {
  const res = await fetch(BRIDGE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "snapshot", session: SESSION }),
  });
  const data = await res.json();
  console.log("Current URL:", data.data?.url);
  console.log("Accessibility Tree:\n", data.data?.tree?.slice(0, 2000));
}

main().catch(console.error);
