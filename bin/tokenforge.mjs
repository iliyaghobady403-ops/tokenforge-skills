#!/usr/bin/env node
// TokenForge CLI - list | install | benchmark | inspect | show
import { readFileSync, mkdirSync, writeFileSync, existsSync, appendFileSync } from "node:fs";
import { join, dirname, resolve, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { countTokens } from "../lib/tokens.mjs";
import { distill } from "../lib/distill.mjs";
import { sceneOutline, sliceByScript } from "../lib/unity.mjs";
import { tscnOutline } from "../lib/godot.mjs";
import { outline, extractSymbol } from "../lib/outline.mjs";
import { sliceSchema } from "../lib/sql.mjs";
import { buildCsDeps, ubtErrors } from "../lib/unreal.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(ROOT, "skills-manifest.json"), "utf8"));
const args = process.argv.slice(2);
const cmd = args[0];
const flag = (n, d = null) => { const i = args.indexOf("--" + n); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : true) : d; };
const positional = args.slice(1).filter((a, i, arr) => !a.startsWith("--") && !(i > 0 && arr[i - 1].startsWith("--") && !["--all", "--json", "--agents-md", "--dry-run"].includes(arr[i - 1])));

const TARGETS = {
  claude: (n) => join(".claude", "skills", n, "SKILL.md"),
  codex: (n) => join(".codex", "skills", n, "SKILL.md"),
  cursor: (n) => join(".cursor", "rules", n + ".mdc"),
  windsurf: (n) => join(".windsurf", "rules", n + ".md"),
};

function help() {
  console.log([
    "TokenForge - Less context. More code.  (by @qyyur https://t.me/qyyur)",
    "",
    "usage: tokenforge <command>",
    "  list [--category Core|Debugging|\"Game Dev\"|Data/DevOps] [--json]",
    "  show <skill>                         print a SKILL.md",
    "  install <skill...>|--all [--agent claude|codex|cursor|windsurf] [--dir .] [--agents-md] [--dry-run]",
    "  benchmark [--json]                   run the reproducible token benchmark",
    "  inspect <file|-> [--guid G] [--symbol NAME] [--query SQL]   lean view of a file + token savings",
  ].join("\n"));
}

const readSkill = (n) => readFileSync(join(ROOT, "skills", n, "SKILL.md"), "utf8");

function install() {
  const names = flag("all") ? manifest.skills.map((s) => s.name) : positional;
  const unknown = names.filter((n) => !manifest.skills.some((s) => s.name === n));
  if (!names.length || unknown.length) { console.error(unknown.length ? "unknown skill(s): " + unknown.join(", ") : "name skills to install or pass --all"); process.exit(2); }
  const agent = flag("agent", "claude"); const dir = resolve(flag("dir", "."));
  if (!TARGETS[agent]) { console.error("unknown --agent " + agent); process.exit(2); }
  for (const n of names) {
    let md = readSkill(n);
    if (agent === "cursor") { const s = manifest.skills.find((x) => x.name === n); md = "---\ndescription: " + s.description + "\nalwaysApply: false\n---\n" + md.replace(/^---\n[\s\S]*?\n---\n/, ""); }
    const p = join(dir, TARGETS[agent](n));
    if (!flag("dry-run")) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, md); }
    console.log((flag("dry-run") ? "would write " : "installed ") + p);
  }
  if (flag("agents-md")) {
    const block = "\n## TokenForge skills\n" + names.map((n) => "- " + n + ": " + manifest.skills.find((s) => s.name === n).description).join("\n") + "\n";
    if (!flag("dry-run")) appendFileSync(join(dir, "AGENTS.md"), block);
    console.log("appended skill index to " + join(dir, "AGENTS.md"));
  }
}

function inspect() {
  const file = positional[0];
  if (!file) { console.error("usage: tokenforge inspect <file|->"); process.exit(2); }
  let text;
  try { text = file === "-" ? readFileSync(0, "utf8") : readFileSync(file, "utf8"); }
  catch (e) { console.error("tokenforge inspect: cannot read " + file + " (" + (e.code || e.message) + ")"); process.exit(2); }
  const ext = file === "-" ? "" : extname(file).toLowerCase();
  let kind, lean;
  if ([".unity", ".prefab"].includes(ext)) { kind = "unity-lean"; lean = flag("guid") ? sliceByScript(text, flag("guid")) : sceneOutline(text); }
  else if (ext === ".tscn") { kind = "godot-lean"; lean = tscnOutline(text); }
  else if (basename(file).endsWith(".Build.cs")) { kind = "unreal-lean"; lean = JSON.stringify(buildCsDeps(text), null, 1); }
  else if (ext === ".sql" && flag("query")) { kind = "sql-surgeon"; lean = sliceSchema(text, flag("query")).sql; }
  else if (ext === ".log" || ext === ".txt" || file === "-") { kind = /UnrealBuildTool|UBT|ld\.lld|LNK\d{4}/.test(text) ? "unreal-lean" : "log-distiller"; lean = kind === "unreal-lean" ? ubtErrors(text) : distill(text); }
  else if (flag("symbol")) { kind = "symbol"; const s = extractSymbol(text, flag("symbol")); lean = s ? "L" + s.start + "-" + s.end + "\n" + s.code : "symbol not found"; }
  else { kind = "outline"; lean = outline(text); }
  const a = countTokens(text), b = countTokens(lean);
  console.log(lean);
  console.error("\n[tokenforge " + kind + "] " + a + " -> " + b + " tokens (" + (a ? ((1 - b / a) * 100).toFixed(1) : 0) + "% saved)");
}

async function main() {
  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") return help();
  if (cmd === "list") {
    const cat = flag("category");
    const rows = manifest.skills.filter((s) => !cat || s.category === cat);
    if (flag("json")) return console.log(JSON.stringify(rows, null, 2));
    for (const s of rows) console.log(s.name.padEnd(22) + s.category.padEnd(13) + String(s.tokens).padStart(5) + " tok  " + s.description.slice(0, 80) + (s.description.length > 80 ? "..." : ""));
    return console.log("\n" + rows.length + " skills | install: tokenforge install <name> --agent claude");
  }
  if (cmd === "show") { const n = positional[0]; if (!manifest.skills.some((s) => s.name === n)) { console.error("unknown skill " + n); process.exit(2); } return process.stdout.write(readSkill(n)); }
  if (cmd === "install") return install();
  if (cmd === "inspect") return inspect();
  if (cmd === "benchmark") {
    const { runBenchmarks } = await import("../benchmarks/run.mjs");
    const rows = runBenchmarks();
    if (flag("json")) return console.log(JSON.stringify(rows, null, 2));
    for (const r of rows) console.log(r.title.padEnd(36) + String(r.standardTokens).padStart(9) + " -> " + String(r.tokenforgeTokens).padStart(6) + "  " + r.reductionPct + "% saved");
    return;
  }
  console.error("unknown command: " + cmd); help(); process.exit(2);
}
main();
