import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "content/demo.json"), "utf8"));
for (const marker of ['id="cmd"','id="sr-status"','id="visual-board"','id="history-log"','id="speak-btn"','id="ds-ai-toggle"','id="spectator-toggle"','processCommand','initGame']) {
  if (!html.includes(marker)) throw new Error("Playable missing required marker: " + marker);
}
for (const mechanic of manifest.mechanics) {
  if (!html.toLowerCase().includes(mechanic.replaceAll("-", " "))) throw new Error("Playable missing mechanic: " + mechanic);
}
if (manifest.status !== "architecture-lab-extraction") throw new Error("Unexpected demo.json status: " + manifest.status);
execFileSync(process.execPath, [path.join(root, "scripts/build-itch.mjs")], { cwd: root, stdio: "inherit" });
const archive = path.join(root, "artifacts/veiled-dominion-duet-itch.zip");
const entries = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" }).split(/\r?\n/).map((entry) => entry.replace(/^\.\//, ""));
for (const required of ["LICENSE", "DIST-LICENSE-SCOPE.txt", "content/demo.json"]) {
  if (!entries.includes(required)) throw new Error("Itch archive missing required file: " + required);
}
const archivedManifest = JSON.parse(execFileSync("unzip", ["-p", archive, "content/demo.json"], { encoding: "utf8" }));
if (archivedManifest.status !== "architecture-lab-extraction") throw new Error("Itch archive changed demo.json status");
console.log("Duet runtime smoke test OK");
