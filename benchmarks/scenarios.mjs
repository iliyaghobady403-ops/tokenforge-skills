// Benchmark scenarios: what a naive agent loads (standard) vs what the TokenForge protocol loads.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { distill } from "../lib/distill.mjs";
import { sliceByScript, sceneOutline, metaGuid } from "../lib/unity.mjs";
import { tscnOutline } from "../lib/godot.mjs";
import { outline, extractSymbol } from "../lib/outline.mjs";
import { unifiedDiff } from "../lib/diff.mjs";
import { sliceSchema } from "../lib/sql.mjs";
import { buildCsDeps, ubtErrors } from "../lib/unreal.mjs";

export const FIX = join(dirname(fileURLToPath(import.meta.url)), "fixtures");
const read = (p) => readFileSync(join(FIX, p), "utf8");
const walk = (d) => readdirSync(join(FIX, d)).flatMap((f) => statSync(join(FIX, d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]);
const dump = (paths) => paths.map((p) => "=== " + p + " ===\n" + read(p)).join("\n");
const block = (title, s) => "## " + title + "\n" + s.trim() + "\n";

export const SCENARIOS = [
  {
    id: "unity-nullref", title: "Unity C# NullRef Bug", skills: ["log-distiller", "unity-lean", "debug-surgeon"],
    task: "Task: Player jumping is broken and the console is spamming NullReferenceException. Find the root cause and fix it.",
    standard: () => dump(["unity/Logs/Editor.log", "unity/Assets/Scripts/PlayerController.cs", "unity/Assets/Scenes/Level01.unity"]),
    lean: () => {
      const cs = read("unity/Assets/Scripts/PlayerController.cs");
      const guid = metaGuid(read("unity/Assets/Scripts/PlayerController.cs.meta"));
      return [block("log-distiller: Editor.log", distill(read("unity/Logs/Editor.log"))), block("outline: PlayerController.cs", outline(cs)), block("symbol: PlayerController.Update (L" + extractSymbol(cs, "Update").start + ")", extractSymbol(cs, "Update").code), block("unity-lean: Level01.unity objects using PlayerController", sliceByScript(read("unity/Assets/Scenes/Level01.unity"), guid))].join("\n");
    },
  },
  {
    id: "godot-signal", title: "Godot Signal Refactor", skills: ["godot-lean", "delta-coding"],
    task: "Task: the HUD health bar never updates when the player takes damage. Fix the signal wiring and rename health_changed to hp_changed everywhere.",
    standard: () => dump(walk("godot")),
    lean: () => [...walk("godot/scenes").map((p) => block("godot-lean: " + p, tscnOutline(read(p)))), ...walk("godot/scripts").map((p) => block("outline: " + p, outline(read(p)).split("\n").filter((l) => !/_helper_/.test(l)).join("\n"))), block("symbol: player.gd take_damage", extractSymbol(read("godot/scripts/player.gd"), "take_damage").code)].join("\n"),
  },
  {
    id: "ci-log", title: "800-Line CI Failure Log", skills: ["log-distiller", "test-targeter"],
    task: "Task: CI is red on main. Tell me what failed and the exact command to reproduce it locally.",
    standard: () => dump(["ci/github-actions-failure.log"]),
    lean: () => block("log-distiller: github-actions-failure.log", distill(read("ci/github-actions-failure.log"))),
  },
  {
    id: "repo-bugfix", title: "Repo Dump vs Navigator + Delta", skills: ["repo-navigator", "delta-coding", "test-targeter"],
    task: "Task: expired coupons are still being applied. Fix it and make tests/cart.test.ts pass.",
    standard: () => dump(walk("repo")) + "\n\n## agent output (full-file rewrite)\n" + read("pr/after/src/services/cart.ts"),
    lean: () => {
      const files = walk("repo");
      const hits = files.flatMap((p) => read(p).split("\n").map((l, i) => [p, i + 1, l]).filter(([, , l]) => /coupon/i.test(l)).map(([p, n, l]) => p + ":" + n + ": " + l.trim())).slice(0, 14);
      const cart = read("repo/src/services/cart.ts");
      return [block("repo card", "files: " + files.length + " | " + files.map((p) => p.replace("repo/", "")).join(", ")), block("rg -n coupon", hits.join("\n")), block("symbol: applyCoupon (cart.ts L" + extractSymbol(cart, "applyCoupon").start + ")", extractSymbol(cart, "applyCoupon").code), block("agent output (delta)", unifiedDiff(read("pr/before/src/services/cart.ts"), read("pr/after/src/services/cart.ts"), { file: "src/services/cart.ts" }))].join("\n");
    },
  },
  {
    id: "pr-review", title: "Multi-File PR Review", skills: ["review-delta"],
    task: "Task: review this PR (coupon validation + refund guard). List bugs and risks.",
    standard: () => dump(walk("pr/before")) + "\n" + dump(walk("pr/after")),
    lean: () => walk("pr/before").map((p) => {
      const a = read(p), b = read(p.replace("pr/before", "pr/after")), f = p.replace("pr/before/", "");
      if (a.replace(/\s+/g, "").replace(/["']/g, "") === b.replace(/\s+/g, "").replace(/["']/g, "")) return "skip " + f + " (formatting-only)";
      return block("diff " + f, unifiedDiff(a, b, { file: f }));
    }).join("\n"),
  },
  {
    id: "unreal-link", title: "Unreal LNK / Undefined Symbol", skills: ["unreal-lean", "log-distiller"],
    task: "Task: the editor build fails at link time. Fix the build.",
    standard: () => dump(["unreal/Saved/Logs/UBT-ArenaEditor.log", "unreal/Source/Arena/ArenaCharacter.h", "unreal/Source/Arena/ArenaCharacter.cpp", "unreal/Source/Arena/Arena.Build.cs"]),
    lean: () => [block("unreal-lean: UBT errors", ubtErrors(read("unreal/Saved/Logs/UBT-ArenaEditor.log"))), block("unreal-lean: Arena.Build.cs deps", JSON.stringify(buildCsDeps(read("unreal/Source/Arena/Arena.Build.cs")))), block("symbol: SetupPlayerInputComponent", extractSymbol(read("unreal/Source/Arena/ArenaCharacter.cpp"), "AArenaCharacter::SetupPlayerInputComponent").code)].join("\n"),
  },
  {
    id: "sql-slow", title: "SQL Slow Query (50-table schema)", skills: ["sql-surgeon"],
    task: "Task: this top-products query takes 9s. Explain why and propose an index.",
    standard: () => dump(["sql/schema.sql", "sql/slow-query.sql"]),
    lean: () => { const s = sliceSchema(read("sql/schema.sql"), read("sql/slow-query.sql")); return block("sql-surgeon: " + s.tables.length + "/" + s.total + " tables", s.sql) + block("query", read("sql/slow-query.sql")); },
  },
];

export function build(s) { return { standard: s.task + "\n\n" + s.standard(), tokenforge: s.task + "\nSkills: " + s.skills.join(", ") + "\n\n" + s.lean() }; }
