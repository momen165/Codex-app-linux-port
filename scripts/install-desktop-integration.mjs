import { access, chmod, copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const distRoot = path.join(projectRoot, "dist");
const iconRoot = path.join(projectRoot, "build", "icons", "png");

const appImagePath = process.argv[2]
  ? path.resolve(process.argv[2])
  : await findLatestAppImage();

if (!appImagePath) {
  throw new Error("No AppImage was found. Build one first or pass an explicit AppImage path.");
}

await access(appImagePath, constants.R_OK);

const installRoot = path.join(os.homedir(), ".local", "opt", "codex-app");
const desktopRoot = path.join(os.homedir(), ".local", "share", "applications");
const iconInstallRoot = path.join(os.homedir(), ".local", "share", "icons", "hicolor");
const installedAppImage = path.join(installRoot, "codex-app.AppImage");
const desktopFilePath = path.join(desktopRoot, "codex-app.desktop");

await mkdir(installRoot, { recursive: true });
await mkdir(desktopRoot, { recursive: true });

await copyFile(appImagePath, installedAppImage);
await chmod(installedAppImage, 0o755);

for (const iconName of await readdir(iconRoot)) {
  const size = path.basename(iconName, ".png");
  const targetDir = path.join(iconInstallRoot, size, "apps");
  await mkdir(targetDir, { recursive: true });
  await copyFile(path.join(iconRoot, iconName), path.join(targetDir, "codex.png"));
}

const desktopFile = [
  "[Desktop Entry]",
  "Type=Application",
  "Version=1.0",
  "Name=Codex",
  "Comment=OpenAI Codex desktop application",
  `Exec=${shellQuote(installedAppImage)} %U`,
  "Icon=codex",
  "Terminal=false",
  "Categories=Development;",
  "MimeType=x-scheme-handler/codex;",
  "StartupWMClass=Codex"
].join("\n");

await writeFile(desktopFilePath, `${desktopFile}\n`, "utf8");

runOptional("update-desktop-database", [desktopRoot]);
runOptional("gtk-update-icon-cache", ["-f", "-t", path.join(os.homedir(), ".local", "share", "icons", "hicolor")]);

console.log(`Installed AppImage to ${installedAppImage}`);
console.log(`Installed desktop entry to ${desktopFilePath}`);

async function findLatestAppImage() {
  let entries;
  try {
    entries = await readdir(distRoot);
  } catch {
    return null;
  }

  const appImages = entries
    .filter((entry) => entry.endsWith(".AppImage"))
    .sort((a, b) => a.localeCompare(b));

  return appImages.length > 0 ? path.join(distRoot, appImages.at(-1)) : null;
}

function runOptional(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    encoding: "utf8"
  });

  if (result.error && result.error.code === "ENOENT") {
    return;
  }
}

function shellQuote(value) {
  return `"${value.replace(/"/g, '\\"')}"`;
}
