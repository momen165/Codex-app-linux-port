import { existsSync } from "node:fs";
import { cp, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const extractedRoot = path.join(projectRoot, "work", "app.asar.extracted");

if (!existsSync(extractedRoot)) {
  throw new Error("Upstream assets are missing. Run npm run extract:dmg first.");
}

await syncDir(path.join(extractedRoot, ".vite"), path.join(projectRoot, ".vite"));
await syncDir(path.join(extractedRoot, "webview"), path.join(projectRoot, "webview"));

console.log("Synchronized reusable upstream Electron assets.");

async function syncDir(from, to) {
  if (!existsSync(from)) {
    throw new Error(`Missing upstream directory: ${from}`);
  }

  await rm(to, { recursive: true, force: true });
  await cp(from, to, { recursive: true });
}
