// Herdr's Ctrl+click, from bin/xdg-open: opens text file argv[2] in a viewer tab of the shown
// space (HTML in herdr-html-preview's, when it's installed), or selects the tab already showing it. Exits nonzero, opening nothing, for any other
// link; bin/xdg-open then hands it to the system's xdg-open.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";
import { MOD, IS_TEXT, viewCommand, viewerMod, isHtml, htmlPreviewManifest, linkFile } from "../match.js";

const file = linkFile(process.argv[2] ?? "", homedir(), existsSync);
if (!file) process.exit(1);
if (spawnSync("sh", ["-c", IS_TEXT, MOD, file]).status !== 0) process.exit(1);
const space = JSON.parse(execFileSync("herdr-app", ["ls"], { encoding: "utf8" })).spaces.find(s => s.active);
if (!space) process.exit(1);
const configHome = process.env.XDG_CONFIG_HOME || "";
const appHome = process.env.HERDR_APP_HOME || join(isAbsolute(configHome) ? configHome : join(homedir(), ".config"), "herdr-app");
const mod = viewerMod(file, isHtml(file) && existsSync(htmlPreviewManifest(appHome)));
const [command, args] = viewCommand(space, file, homedir(), null, undefined, mod);
execFileSync("herdr-app", ["do", command, JSON.stringify(args)], { stdio: "ignore" });
