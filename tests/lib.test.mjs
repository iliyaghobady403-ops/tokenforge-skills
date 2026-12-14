import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { countTokens } from "../lib/tokens.mjs";
import { distill } from "../lib/distill.mjs";
import { sliceByScript, metaGuid, indexScene } from "../lib/unity.mjs";
import { parseTscn, tscnOutline } from "../lib/godot.mjs";
import { outline, extractSymbol } from "../lib/outline.mjs";
import { unifiedDiff, diffLines } from "../lib/diff.mjs";
import { sliceSchema } from "../lib/sql.mjs";
import { buildCsDeps, ubtErrors } from "../lib/unreal.mjs";
import { makeZip, crc32 } from "../lib/zip.mjs";
import { runBenchmarks } from "../benchmarks/run.mjs";

const F = (p) => readFileSync("benchmarks/fixtures/" + p, "utf8");

test("token estimator is deterministic and sane", () => {
  assert.equal(countTokens(""), 0);
  assert.equal(countTokens("hello world"), 2);
  const t = countTokens("The quick brown fox jumps over the lazy dog.");
  assert.ok(t >= 9 && t <= 12, String(t));
  assert.equal(countTokens(F("ci/github-actions-failure.log")), countTokens(F("ci/github-actions-failure.log")));
});

test("log-distiller keeps the failure and collapses repeats", () => {
  const out = distill(F("unity/Logs/Editor.log"));
  assert.match(out, /NullReferenceException/);
  assert.match(out, /\(x180\)/);
  assert.match(out, /PlayerController\.cs:37/);
  const ci = distill(F("ci/github-actions-failure.log"));
  assert.match(ci, /AssertionError: expected 10 to equal 0/);
  assert.match(ci, /tests\/cart\.test\.ts:38:31/);
  assert.match(ci, /exit code 1/);
  assert.ok(ci.split("\n").length < 40);
});

test("unity-lean slices the scene by script GUID and flags unassigned refs", () => {
  const guid = metaGuid(F("unity/Assets/Scripts/PlayerController.cs.meta"));
  assert.equal(guid, "4f3a9c2b8e1d47a6b5c3d2e1f0a9b8c7");
  const s = sliceByScript(F("unity/Assets/Scenes/Level01.unity"), guid);
  assert.match(s, /GameObject 'Player'/);
  assert.match(s, /unassigned refs: body, animator/);
  assert.ok(indexScene(F("unity/Assets/Scenes/Level01.unity")).objects.length > 80);
});

test("godot-lean extracts nodes and connections", () => {
  const { nodes, connections } = parseTscn(F("godot/scenes/main.tscn"));
  assert.equal(nodes[0].name, "Main");
  assert.deepEqual(connections.map((c) => c.method), ["_on_health_changed", "_on_player_died"]);
  assert.match(tscnOutline(F("godot/scenes/player.tscn")), /Hurtbox\.area_entered -> \.::_on_hurtbox_area_entered/);
});

test("outline + extractSymbol (C#, GDScript, C++)", () => {
  const cs = F("unity/Assets/Scripts/PlayerController.cs");
  assert.match(outline(cs), /void Update\(\)/);
  assert.match(extractSymbol(cs, "Update").code, /body\.velocity\.x/);
  assert.match(extractSymbol(F("godot/scripts/player.gd"), "take_damage").code, /health_changed\.emit/);
  assert.match(extractSymbol(F("unreal/Source/Arena/ArenaCharacter.cpp"), "AArenaCharacter::SetupPlayerInputComponent").code, /BindAction/);
});

test("unified diff is minimal and round-trips line counts", () => {
  const a = "a\nb\nc\nd\ne\nf\ng\nh", b = "a\nb\nC\nd\ne\nf\ng\nh\ni";
  const d = unifiedDiff(a, b, { file: "x.txt", context: 1 });
  assert.match(d, /^--- a\/x\.txt/);
  assert.match(d, /-c\n\+C/);
  const ops = diffLines(a, b);
  assert.equal(ops.filter((o) => o.t === "+").length, 2);
  assert.equal(ops.filter((o) => o.t === "-").length, 1);
  assert.equal(unifiedDiff("same", "same"), "");
});

test("sql-surgeon keeps only referenced tables + FK targets", () => {
  const s = sliceSchema(F("sql/schema.sql"), F("sql/slow-query.sql"));
  assert.deepEqual([...s.tables].sort(), ["order_items", "orders", "products", "users"]);
  assert.ok(s.total >= 50);
});

test("unreal-lean reads Build.cs deps and linker errors", () => {
  assert.deepEqual(buildCsDeps(F("unreal/Source/Arena/Arena.Build.cs")).PublicDependency, ["Core", "CoreUObject", "Engine", "InputCore"]);
  const e = ubtErrors(F("unreal/Saved/Logs/UBT-ArenaEditor.log"));
  assert.match(e, /undefined symbol: UEnhancedInputComponent::BindAction/);
  assert.ok(e.split("\n").length <= 10);
});

test("zip writer produces a valid archive", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const z = makeZip([{ name: "a/SKILL.md", content: "hello" }, { name: "b.txt", content: "world" }]);
  assert.deepEqual([...z.slice(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  const end = z.length - 22;
  assert.deepEqual([...z.slice(end, end + 4)], [0x50, 0x4b, 0x05, 0x06]);
  assert.equal(z[end + 10], 2);
});

test("benchmarks show large, honest reductions on every scenario", () => {
  const rows = runBenchmarks();
  assert.ok(rows.length >= 7);
  for (const r of rows) { assert.ok(r.tokenforgeTokens < r.standardTokens, r.id); assert.ok(r.reductionPct > 50, r.id + " " + r.reductionPct); }
});

test("CLI list / show / inspect / install --dry-run", () => {
  const run = (...a) => execFileSync(process.execPath, ["bin/tokenforge.mjs", ...a], { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  assert.match(run("list"), /15 skills/);
  assert.equal(JSON.parse(run("list", "--json", "--category", "Game Dev")).length, 3);
  assert.match(run("show", "unity-lean"), /^---\nname: unity-lean/);
  assert.match(run("inspect", "benchmarks/fixtures/godot/scenes/main.tscn"), /Player\.health_changed -> HUD::_on_health_changed/);
  assert.match(run("inspect", "benchmarks/fixtures/unity/Assets/Scenes/Level01.unity", "--guid", "4f3a9c2b8e1d47a6b5c3d2e1f0a9b8c7"), /unassigned refs/);
  assert.match(run("install", "delta-coding", "unity-lean", "--agent", "cursor", "--dry-run"), /\.cursor\/rules\/unity-lean\.mdc/);
  assert.match(run("benchmark"), /% saved/);
});

test("CLI inspect on a missing file exits 2 with a message, not a stack trace", async () => {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, ["bin/tokenforge.mjs", "inspect", "/definitely/missing.unity"], { encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /cannot read \/definitely\/missing\.unity \(ENOENT\)/);
  assert.doesNotMatch(r.stderr, /at readFileSync/);
});
