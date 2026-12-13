#!/usr/bin/env node
// Deterministically (re)generates the realistic benchmark fixtures. Output is committed.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
let seed = 1337;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const hex = (n) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(rnd() * 16)]).join("");
const num = (a, b, d = 3) => (a + rnd() * (b - a)).toFixed(d);
const put = (p, s) => { const f = join(ROOT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };

// ---------------- Unity ----------------
const PLAYER_GUID = "4f3a9c2b8e1d47a6b5c3d2e1f0a9b8c7";
const scriptNames = ["PlayerController", "EnemyAI", "GameManager", "UIHud", "Collectible", "CameraFollow"];
const guids = Object.fromEntries(scriptNames.map((n) => [n, n === "PlayerController" ? PLAYER_GUID : hex(32)]));
function csClass(name, extra) {
  const fields = ["speed", "acceleration", "maxHealth", "damage", "cooldown", "range"].map((f, i) => "    [SerializeField] private float " + f + " = " + num(1, 20, 1) + "f;").join("\n");
  const methods = ["Start", "OnEnable", "OnDisable", "FixedUpdate", "LateUpdate"].map((m) => "    void " + m + "()\n    {\n" + Array.from({ length: 6 }, (_, i) => "        // " + m.toLowerCase() + " step " + i + "\n        " + pick(["timer", "state", "velocity", "cache"]) + " = " + pick(["Mathf.Lerp(timer, 0f, Time.deltaTime);", "transform.position;", "Vector3.zero;", "GetInstanceID();"])).join("\n") + "\n    }").join("\n\n");
  return "using UnityEngine;\nusing System.Collections.Generic;\n\nnamespace Arena.Gameplay\n{\npublic class " + name + " : MonoBehaviour\n{\n" + fields + "\n    private float timer;\n    private object state;\n    private Vector3 velocity, cache;\n\n" + extra + "\n\n" + methods + "\n}\n}\n";
}
const playerExtra = [
  "    [SerializeField] private Rigidbody2D body;",
  "    [SerializeField] private Animator animator;",
  "    [SerializeField] private float jumpForce = 7.5f;",
  "    [SerializeField] private LayerMask groundMask;",
  "    private bool grounded;",
  "",
  "    void Awake()",
  "    {",
  "        animator = GetComponentInChildren<Animator>();",
  "    }",
  "",
  "    void Update()",
  "    {",
  "        grounded = Physics2D.OverlapCircle(transform.position, 0.2f, groundMask);",
  "        if (grounded && Input.GetButtonDown(\"Jump\"))",
  "        {",
  "            body.AddForce(Vector2.up * jumpForce, ForceMode2D.Impulse);",
  "            animator.SetTrigger(\"Jump\");",
  "        }",
  "        animator.SetFloat(\"Speed\", Mathf.Abs(body.velocity.x));",
  "    }",
].join("\n");
const playerSrc = csClass("PlayerController", playerExtra);
const NRE_LINE = playerSrc.split("\n").findIndex((l) => l.includes("body.velocity.x")) + 1;
for (const n of scriptNames) {
  put("unity/Assets/Scripts/" + n + ".cs", csClass(n, n === "PlayerController" ? playerExtra : "    public void Tick" + n + "() { timer += Time.deltaTime; }"));
  put("unity/Assets/Scripts/" + n + ".cs.meta", "fileFormatVersion: 2\nguid: " + guids[n] + "\nMonoImporter:\n  externalObjects: {}\n  serializedVersion: 2\n  defaultReferences: []\n  executionOrder: 0\n  icon: {instanceID: 0}\n  userData: \n  assetBundleName: \n  assetBundleVariant: \n");
}
put("unity/Assets/Scripts/Arena.Gameplay.asmdef", JSON.stringify({ name: "Arena.Gameplay", rootNamespace: "Arena.Gameplay", references: ["Unity.InputSystem", "Unity.TextMeshPro"], includePlatforms: [], autoReferenced: true }, null, 4) + "\n");

let fid = 200000;
const docs = ["%YAML 1.1\n%TAG !u! tag:unity3d.com,2011:"];
const tr = (id, go, parent) => "--- !u!4 &" + id + "\nTransform:\n  m_ObjectHideFlags: 0\n  m_CorrespondingSourceObject: {fileID: 0}\n  m_PrefabInstance: {fileID: 0}\n  m_PrefabAsset: {fileID: 0}\n  m_GameObject: {fileID: " + go + "}\n  serializedVersion: 2\n  m_LocalRotation: {x: 0, y: " + num(-1, 1, 4) + ", z: 0, w: " + num(0, 1, 4) + "}\n  m_LocalPosition: {x: " + num(-80, 80) + ", y: " + num(0, 12) + ", z: " + num(-80, 80) + "}\n  m_LocalScale: {x: 1, y: 1, z: 1}\n  m_ConstrainProportionsScale: 0\n  m_Children: []\n  m_Father: {fileID: " + parent + "}\n  m_LocalEulerAnglesHint: {x: 0, y: " + num(0, 360, 1) + ", z: 0}";
const comp = (cls, type, id, go, extra) => "--- !u!" + cls + " &" + id + "\n" + type + ":\n  m_ObjectHideFlags: 0\n  m_CorrespondingSourceObject: {fileID: 0}\n  m_PrefabInstance: {fileID: 0}\n  m_PrefabAsset: {fileID: 0}\n  m_GameObject: {fileID: " + go + "}\n  m_Enabled: 1\n" + extra;
const mb = (id, go, script, fields) => comp(114, "MonoBehaviour", id, go, "  m_EditorHideFlags: 0\n  m_Script: {fileID: 11500000, guid: " + script + ", type: 3}\n  m_Name: \n  m_EditorClassIdentifier: \n" + fields);
const renderer = (id, go) => comp(23, "MeshRenderer", id, go, "  m_CastShadows: 1\n  m_ReceiveShadows: 1\n  m_DynamicOccludee: 1\n  m_MotionVectors: 1\n  m_LightProbeUsage: 1\n  m_ReflectionProbeUsage: 1\n  m_RenderingLayerMask: 1\n  m_RendererPriority: 0\n  m_Materials:\n  - {fileID: 2100000, guid: " + hex(32) + ", type: 2}\n  m_StaticBatchInfo:\n    firstSubMesh: 0\n    subMeshCount: 0\n  m_StaticBatchRoot: {fileID: 0}\n  m_ProbeAnchor: {fileID: 0}\n  m_LightProbeVolumeOverride: {fileID: 0}\n  m_ScaleInLightmap: 1\n  m_ReceiveGI: 1\n  m_PreserveUVs: 0\n  m_StitchLightmapSeams: 1\n  m_SelectedEditorRenderState: 3\n  m_SortingLayerID: 0\n  m_SortingOrder: 0");
function gameObject(name, comps, active = 1) {
  const go = fid++; const ids = comps.map(() => fid++);
  docs.push("--- !u!1 &" + go + "\nGameObject:\n  m_ObjectHideFlags: 0\n  m_CorrespondingSourceObject: {fileID: 0}\n  m_PrefabInstance: {fileID: 0}\n  m_PrefabAsset: {fileID: 0}\n  serializedVersion: 6\n  m_Component:\n" + ids.map((i) => "  - component: {fileID: " + i + "}").join("\n") + "\n  m_Layer: 0\n  m_Name: " + name + "\n  m_TagString: Untagged\n  m_Icon: {fileID: 0}\n  m_NavMeshLayer: 0\n  m_StaticEditorFlags: 0\n  m_IsActive: " + active);
  comps.forEach((c, i) => docs.push(c(ids[i], go)));
  return go;
}
gameObject("Main Camera", [(i, g) => tr(i, g, 0), (i, g) => comp(20, "Camera", i, g, "  serializedVersion: 2\n  m_ClearFlags: 1\n  m_BackGroundColor: {r: 0.19, g: 0.3, b: 0.47, a: 0}\n  field of view: 60\n  orthographic: 1\n  orthographic size: 6"), (i, g) => mb(i, g, guids.CameraFollow, "  target: {fileID: 100020}\n  smoothing: 0.12")]);
gameObject("Directional Light", [(i, g) => tr(i, g, 0), (i, g) => comp(108, "Light", i, g, "  serializedVersion: 10\n  m_Type: 1\n  m_Color: {r: 1, g: 0.95, b: 0.84, a: 1}\n  m_Intensity: 1.1\n  m_Shadows:\n    m_Type: 2\n    m_Resolution: -1\n    m_Strength: 1")]);
gameObject("GameManager", [(i, g) => tr(i, g, 0), (i, g) => mb(i, g, guids.GameManager, "  startLives: 3\n  levelTime: 180\n  hud: {fileID: 100050}")]);
for (let k = 0; k < 80; k++) {
  const kind = pick(["Enemy_Slime", "Enemy_Bat", "Crate", "Coin", "Platform", "Spike", "Torch", "Tile_Grass", "Tile_Stone"]);
  const cs = [(i, g) => tr(i, g, 0), (i, g) => comp(33, "MeshFilter", i, g, "  m_Mesh: {fileID: 10202, guid: 0000000000000000e000000000000000, type: 0}"), renderer];
  if (kind.startsWith("Enemy")) cs.push((i, g) => comp(50, "Rigidbody2D", i, g, "  serializedVersion: 4\n  m_BodyType: 0\n  m_Mass: " + num(0.5, 3, 2) + "\n  m_LinearDrag: 0\n  m_GravityScale: 1"), (i, g) => mb(i, g, guids.EnemyAI, "  patrolSpeed: " + num(1, 4, 2) + "\n  aggroRange: " + num(3, 9, 1) + "\n  target: {fileID: 100020}"));
  if (kind === "Coin") cs.push((i, g) => mb(i, g, guids.Collectible, "  value: 10\n  pickupSfx: {fileID: 8300000, guid: " + hex(32) + ", type: 3}"));
  gameObject(kind + "_" + String(k).padStart(3, "0"), cs, rnd() > 0.08 ? 1 : 0);
}
fid = 100020; // Player gets a stable id referenced by others
gameObject("Player", [(i, g) => tr(i, g, 0), (i, g) => comp(50, "Rigidbody2D", i, g, "  serializedVersion: 4\n  m_BodyType: 0\n  m_Mass: 1\n  m_GravityScale: 3"), (i, g) => comp(95, "Animator", i, g, "  serializedVersion: 5\n  m_Controller: {fileID: 9100000, guid: " + hex(32) + ", type: 2}"), (i, g) => mb(i, g, PLAYER_GUID, "  speed: 6\n  acceleration: 40\n  maxHealth: 100\n  damage: 10\n  cooldown: 0.4\n  range: 1.5\n  body: {fileID: 0}\n  animator: {fileID: 0}\n  jumpForce: 7.5\n  groundMask:\n    serializedVersion: 2\n    m_Bits: 256")]);
fid = 100050;
gameObject("HUD", [(i, g) => comp(224, "RectTransform", i, g, "  m_AnchorMin: {x: 0, y: 0}\n  m_AnchorMax: {x: 1, y: 1}"), (i, g) => comp(223, "Canvas", i, g, "  m_RenderMode: 0"), (i, g) => mb(i, g, guids.UIHud, "  livesLabel: {fileID: 100090}\n  timerLabel: {fileID: 100091}")]);
put("unity/Assets/Scenes/Level01.unity", docs.join("\n") + "\n");

const ulog = [];
ulog.push("[Licensing::Module] Trying to connect to existing licensing client channel...", "Built from '2022.3/staging' branch; Version is '2022.3.42f1 (b9a81ad0dd1c) revision 10125597'; Using compiler version '192829333'", "OS: 'Ubuntu 22.04.4 LTS' Language: 'en' Physical Memory: 31795 MB", "[Package Manager] Done resolving packages in 1.42 seconds");
for (let i = 0; i < 260; i++) ulog.push("Start importing Assets/Art/Sprites/tile_" + i + ".png using Guid(" + hex(32) + ") Importer(-1,00000000000000000000000000000000)  -> (artifact id: '" + hex(32) + "') in " + num(0.002, 0.08) + " seconds");
for (let i = 0; i < 120; i++) ulog.push("Compiling shader \"Universal Render Pipeline/Lit\" pass \"ForwardLit\" (fp) " + Math.floor(rnd() * 900) + " variants, prepared in " + num(0.1, 2) + "s");
ulog.push("Refreshing native plugins compatible for Editor in 2.11 ms, found 3 plugins.", "Reloading assemblies after forced synchronous recompile.", "- Finished compile Library/ScriptAssemblies/Arena.Gameplay.dll in 3.81 seconds");
for (let i = 0; i < 40; i++) ulog.push("Assets/Scripts/EnemyAI.cs(" + (30 + i) + ",21): warning CS0414: The field 'EnemyAI.cache' is assigned but its value is never used");
ulog.push("Entering Play Mode", "Loaded scene 'Assets/Scenes/Level01.unity'", "\tDeserialize:            12.411 ms", "\tIntegration:            48.102 ms");
for (let i = 0; i < 180; i++) {
  ulog.push("NullReferenceException: Object reference not set to an instance of an object", "Arena.Gameplay.PlayerController.Update () (at Assets/Scripts/PlayerController.cs:" + NRE_LINE + ")", "", "(Filename: Assets/Scripts/PlayerController.cs Line: " + NRE_LINE + ")", "");
  if (i % 9 === 0) ulog.push("[Physics2D] Contact count " + Math.floor(rnd() * 90) + " frame " + (i * 17));
}
ulog.push("Exiting Play Mode", "Saving scene Assets/Scenes/Level01.unity", "Asset Pipeline Refresh (id=" + hex(32) + "): Total: 0.481 seconds");
put("unity/Logs/Editor.log", ulog.join("\n") + "\n");

// ---------------- Godot ----------------
const sub = (n, t) => Array.from({ length: n }, (_, i) => "[sub_resource type=\"" + t + "\" id=\"" + t + "_" + hex(5) + "\"]\n" + Array.from({ length: 6 }, (_, j) => pick(["resource_name", "length", "loop_mode", "step", "tracks/" + j + "/type", "tracks/" + j + "/path", "tracks/" + j + "/keys"]) + " = " + pick(["\"value\"", num(0, 2), "NodePath(\"Sprite2D:frame\")", "{\"times\": PackedFloat32Array(0, 0.1, 0.2, 0.3), \"transitions\": PackedFloat32Array(1, 1, 1, 1), \"update\": 1, \"values\": [0, 1, 2, 3]}"])).join("\n")).join("\n\n");
put("godot/scenes/player.tscn", "[gd_scene load_steps=24 format=3 uid=\"uid://b" + hex(12) + "\"]\n\n[ext_resource type=\"Script\" path=\"res://scripts/player.gd\" id=\"1_pl\"]\n[ext_resource type=\"Texture2D\" uid=\"uid://c" + hex(12) + "\" path=\"res://art/knight.png\" id=\"2_tx\"]\n\n" + sub(18, "Animation") + "\n\n[sub_resource type=\"RectangleShape2D\" id=\"Shape_hit\"]\nsize = Vector2(14, 22)\n\n[node name=\"Player\" type=\"CharacterBody2D\" groups=[\"player\"]]\ncollision_mask = 3\nscript = ExtResource(\"1_pl\")\nspeed = 180.0\n\n[node name=\"Sprite2D\" type=\"Sprite2D\" parent=\".\"]\ntexture = ExtResource(\"2_tx\")\nhframes = 8\nvframes = 6\n\n[node name=\"AnimationPlayer\" type=\"AnimationPlayer\" parent=\".\"]\nlibraries = {\"\": SubResource(\"AnimationLibrary_main\")}\n\n[node name=\"Hurtbox\" type=\"Area2D\" parent=\".\"]\ncollision_layer = 4\n\n[node name=\"CollisionShape2D\" type=\"CollisionShape2D\" parent=\"Hurtbox\"]\nshape = SubResource(\"Shape_hit\")\n\n[node name=\"InvulnTimer\" type=\"Timer\" parent=\".\"]\nwait_time = 0.8\none_shot = true\n\n[connection signal=\"area_entered\" from=\"Hurtbox\" to=\".\" method=\"_on_hurtbox_area_entered\"]\n[connection signal=\"timeout\" from=\"InvulnTimer\" to=\".\" method=\"_on_invuln_timer_timeout\"]\n");
put("godot/scenes/hud.tscn", "[gd_scene load_steps=9 format=3 uid=\"uid://d" + hex(12) + "\"]\n\n[ext_resource type=\"Script\" path=\"res://scripts/hud.gd\" id=\"1_hud\"]\n[ext_resource type=\"Theme\" path=\"res://ui/theme.tres\" id=\"2_th\"]\n\n" + sub(6, "StyleBoxFlat") + "\n\n[node name=\"HUD\" type=\"CanvasLayer\"]\nscript = ExtResource(\"1_hud\")\n\n[node name=\"HealthBar\" type=\"ProgressBar\" parent=\".\"]\nunique_name_in_owner = true\noffset_right = 200.0\nmax_value = 100.0\nvalue = 100.0\n\n[node name=\"Score\" type=\"Label\" parent=\".\"]\nunique_name_in_owner = true\ntext = \"0\"\n");
put("godot/scenes/main.tscn", "[gd_scene load_steps=40 format=3 uid=\"uid://e" + hex(12) + "\"]\n\n[ext_resource type=\"Script\" path=\"res://scripts/game.gd\" id=\"1_gm\"]\n[ext_resource type=\"PackedScene\" path=\"res://scenes/player.tscn\" id=\"2_pl\"]\n[ext_resource type=\"PackedScene\" path=\"res://scenes/hud.tscn\" id=\"3_hud\"]\n[ext_resource type=\"TileSet\" path=\"res://world/tiles.tres\" id=\"4_ts\"]\n\n" + sub(10, "Gradient") + "\n\n[node name=\"Main\" type=\"Node2D\"]\nscript = ExtResource(\"1_gm\")\n\n[node name=\"World\" type=\"TileMap\" parent=\".\"]\ntile_set = ExtResource(\"4_ts\")\nformat = 2\nlayer_0/tile_data = PackedInt32Array(" + Array.from({ length: 900 }, () => Math.floor(rnd() * 400000)).join(", ") + ")\n\n[node name=\"Player\" parent=\".\" instance=ExtResource(\"2_pl\")]\nposition = Vector2(120, 340)\n\n[node name=\"HUD\" parent=\".\" instance=ExtResource(\"3_hud\")]\n\n[connection signal=\"health_changed\" from=\"Player\" to=\"HUD\" method=\"_on_health_changed\"]\n[connection signal=\"died\" from=\"Player\" to=\".\" method=\"_on_player_died\"]\n");
const gdFill = (n) => Array.from({ length: n }, (_, i) => "func _helper_" + i + "(delta: float) -> void:\n\tvar t := " + num(0, 5) + " * delta\n\tif t > " + num(0, 1) + ":\n\t\tposition.x += t\n").join("\n");
put("godot/scripts/player.gd", "extends CharacterBody2D\nclass_name Player\n\nsignal health_changed(current: int, max_health: int)\nsignal died\n\n@export var speed := 180.0\n@export var max_health := 100\n@onready var anim: AnimationPlayer = $AnimationPlayer\n@onready var invuln: Timer = $InvulnTimer\nvar health := max_health\n\nfunc _physics_process(delta: float) -> void:\n\tvar dir := Input.get_axis(\"move_left\", \"move_right\")\n\tvelocity.x = dir * speed\n\tif not is_on_floor():\n\t\tvelocity.y += 980.0 * delta\n\tmove_and_slide()\n\nfunc take_damage(amount: int) -> void:\n\tif not invuln.is_stopped():\n\t\treturn\n\thealth = max(health - amount, 0)\n\thealth_changed.emit(health, max_health)\n\tinvuln.start()\n\tif health == 0:\n\t\tdied.emit()\n\nfunc _on_hurtbox_area_entered(area: Area2D) -> void:\n\tif area.is_in_group(\"enemy_hitbox\"):\n\t\ttake_damage(area.get_meta(\"damage\", 10))\n\nfunc _on_invuln_timer_timeout() -> void:\n\tanim.play(\"idle\")\n\n" + gdFill(22));
put("godot/scripts/hud.gd", "extends CanvasLayer\n\n@onready var health_bar: ProgressBar = %HealthBar\n@onready var score_label: Label = %Score\n\nfunc _on_player_health_changed(current: int, max_health: int) -> void:\n\thealth_bar.max_value = max_health\n\thealth_bar.value = current\n\nfunc set_score(value: int) -> void:\n\tscore_label.text = str(value)\n\n" + gdFill(8));
put("godot/scripts/game.gd", "extends Node2D\n\nvar score := 0\n\nfunc _ready() -> void:\n\t$HUD.set_score(score)\n\nfunc _on_player_died() -> void:\n\tget_tree().reload_current_scene()\n\n" + gdFill(14));

// ---------------- CI log (800 lines) ----------------
const ci = ["2026-12-13T10:21:58.0012345Z ##[group]Run actions/checkout@v4", "2026-12-13T10:21:58.0034561Z with:", "2026-12-13T10:21:58.0034890Z   repository: acme/shop-api"];
const t = (i) => "2026-12-13T10:2" + (2 + Math.floor(i / 120)) + ":" + String(10 + (i % 50)).padStart(2, "0") + "." + hex(7).replace(/[a-f]/g, "1") + "Z ";
let i = 0;
while (ci.length < 330) ci.push(t(i++) + pick(["npm http fetch GET 200 https://registry.npmjs.org/" + pick(["lodash", "express", "zod", "vitest", "prisma", "@types/node", "esbuild", "rollup"]) + " " + Math.floor(rnd() * 900) + "ms (cache " + pick(["hit", "miss", "revalidated"]) + ")", "added " + Math.floor(rnd() * 40) + " packages in " + num(0.2, 3, 1) + "s", "npm warn deprecated " + pick(["inflight@1.0.6", "glob@7.2.3", "rimraf@3.0.2"]) + ": This module is not supported, and leaks memory."]));
ci.push(t(i++) + "##[group]Run npm test", t(i++) + "> shop-api@2.4.0 test", t(i++) + "> vitest run --reporter=verbose", t(i++), t(i++) + " RUN  v2.1.4 /home/runner/work/shop-api/shop-api");
const suites = ["auth", "users", "products", "orders", "cart", "payments", "search", "inventory", "shipping", "webhooks"];
while (ci.length < 760) { const s = pick(suites); ci.push(t(i++) + " \u2713 tests/" + s + ".test.ts > " + s + " > " + pick(["creates", "updates", "lists", "rejects invalid", "paginates", "handles empty", "caches", "validates schema for"]) + " " + pick(["item", "request", "payload", "record", "token"]) + " " + Math.floor(rnd() * 40) + "ms"); }
ci.push(t(i++) + " \u00d7 tests/cart.test.ts > applyCoupon > rejects expired coupons 4ms", t(i++) + "   \u2192 expected 10 to equal 0", t(i++), t(i++) + "\u23af\u23af\u23af\u23af\u23af\u23af\u23af Failed Tests 1 \u23af\u23af\u23af\u23af\u23af\u23af\u23af", t(i++), t(i++) + " FAIL  tests/cart.test.ts > applyCoupon > rejects expired coupons", t(i++) + "AssertionError: expected 10 to equal 0", t(i++), t(i++) + "- Expected", t(i++) + "+ Received", t(i++), t(i++) + "- 0", t(i++) + "+ 10", t(i++), t(i++) + " \u276f tests/cart.test.ts:38:31", t(i++) + "     36|     const cart = makeCart([{ sku: 'A1', price: 100 }]);", t(i++) + "     37|     const res = applyCoupon(cart, 'XMAS10');", t(i++) + "     38|     expect(res.discount).toBe(0);", t(i++) + "       |                               ^", t(i++));
while (ci.length < 792) ci.push(t(i++) + " \u2713 tests/" + pick(suites) + ".test.ts > misc > " + pick(["edge", "retry", "timeout handling", "locale"]) + " " + Math.floor(rnd() * 20) + "ms");
ci.push(t(i++) + " Test Files  1 failed | 41 passed (42)", t(i++) + "      Tests  1 failed | 413 passed (414)", t(i++) + "   Start at  10:24:01", t(i++) + "   Duration  21.84s (transform 1.2s, setup 0ms, collect 6.1s, tests 11.3s)", t(i++) + "##[error]Process completed with exit code 1.", t(i++) + "##[endgroup]", t(i++) + "Post job cleanup.", t(i++) + "Cleaning up orphan processes");
put("ci/github-actions-failure.log", ci.join("\n") + "\n");

// ---------------- Repo (TypeScript web shop) ----------------
const svc = (name, fns) => "import { db } from '../db/client';\nimport type { " + name[0].toUpperCase() + name.slice(1) + " } from '../types';\n\n" + fns.map((f) => "export async function " + f + "(input: Record<string, unknown>) {\n  const started = Date.now();\n  const rows = await db.query('select * from " + name + " where id = $1', [input.id]);\n  if (!rows.length) throw new Error('" + name + " not found');\n  const value = rows[0];\n  logger.debug('" + f + "', { ms: Date.now() - started });\n  return { ...value, updatedAt: new Date().toISOString() };\n}\n").join("\n");
const files = {
  "src/server.ts": "import express from 'express';\nimport { cartRouter } from './routes/cart';\nimport { ordersRouter } from './routes/orders';\nimport { productsRouter } from './routes/products';\nimport { auth } from './middleware/auth';\n\nconst app = express();\napp.use(express.json());\napp.use(auth);\napp.use('/cart', cartRouter);\napp.use('/orders', ordersRouter);\napp.use('/products', productsRouter);\napp.listen(process.env.PORT ?? 3000);\n",
  "src/types.ts": "export interface Cart { id: string; items: { sku: string; price: number; qty: number }[]; discount: number }\nexport interface Coupon { code: string; percent: number; expiresAt: number }\nexport interface Order { id: string; total: number }\nexport interface Product { sku: string; price: number }\nexport interface User { id: string; email: string }\n",
  "src/services/cart.ts": "import type { Cart, Coupon } from '../types';\nimport { findCoupon } from './coupons';\n\nexport function cartTotal(cart: Cart): number {\n  return cart.items.reduce((s, i) => s + i.price * i.qty, 0);\n}\n\n" + Array.from({ length: 6 }, (_, k) => "export function cartHelper" + k + "(cart: Cart): Cart {\n  // keeps items sorted for stable rendering\n  return { ...cart, items: [...cart.items].sort((a, b) => a.sku.localeCompare(b.sku)) };\n}\n").join("\n") + "\nexport function applyCoupon(cart: Cart, code: string): Cart {\n  const coupon: Coupon | undefined = findCoupon(code);\n  if (!coupon) return { ...cart, discount: 0 };\n  const discount = Math.round(cartTotal(cart) * coupon.percent) / 100;\n  return { ...cart, discount };\n}\n",
  "src/services/coupons.ts": "import type { Coupon } from '../types';\nconst COUPONS: Coupon[] = [\n  { code: 'XMAS10', percent: 10, expiresAt: Date.parse('2025-12-31') },\n  { code: 'WELCOME5', percent: 5, expiresAt: Date.parse('2030-01-01') },\n];\nexport const findCoupon = (code: string) => COUPONS.find((c) => c.code === code);\n",
  "src/services/orders.ts": svc("orders", ["createOrder", "getOrder", "cancelOrder", "refundOrder", "listOrders"]),
  "src/services/products.ts": svc("products", ["getProduct", "listProducts", "updateStock", "searchProducts"]),
  "src/services/users.ts": svc("users", ["getUser", "updateUser", "deleteUser"]),
  "src/services/payments.ts": svc("payments", ["capturePayment", "refundPayment", "getPayment", "listPayments"]),
  "src/routes/cart.ts": "import { Router } from 'express';\nimport { applyCoupon } from '../services/cart';\nexport const cartRouter = Router();\ncartRouter.post('/:id/coupon', async (req, res) => {\n  const cart = await loadCart(req.params.id);\n  res.json(applyCoupon(cart, String(req.body.code ?? '')));\n});\n",
  "src/routes/orders.ts": "import { Router } from 'express';\nimport * as orders from '../services/orders';\nexport const ordersRouter = Router();\n" + ["get", "post", "delete"].map((m) => "ordersRouter." + m + "('/:id', async (req, res) => res.json(await orders.getOrder({ id: req.params.id })));\n").join(""),
  "src/routes/products.ts": "import { Router } from 'express';\nimport * as products from '../services/products';\nexport const productsRouter = Router();\nproductsRouter.get('/', async (_req, res) => res.json(await products.listProducts({})));\n",
  "src/middleware/auth.ts": "import type { Request, Response, NextFunction } from 'express';\nimport { verify } from 'jsonwebtoken';\nexport function auth(req: Request, res: Response, next: NextFunction) {\n  const h = req.headers.authorization ?? '';\n  try { (req as any).user = verify(h.replace('Bearer ', ''), process.env.JWT_SECRET!); next(); }\n  catch { res.status(401).json({ error: 'unauthorized' }); }\n}\n",
  "src/db/client.ts": "import { Pool } from 'pg';\nexport const db = { pool: new Pool({ connectionString: process.env.DATABASE_URL }), async query(sql: string, args: unknown[]) { const r = await this.pool.query(sql, args); return r.rows; } };\n",
  "tests/cart.test.ts": "import { describe, it, expect } from 'vitest';\nimport { applyCoupon } from '../src/services/cart';\nconst makeCart = (items: any[]) => ({ id: 'c1', items: items.map((i) => ({ qty: 1, ...i })), discount: 0 });\ndescribe('applyCoupon', () => {\n  it('applies a valid coupon', () => { expect(applyCoupon(makeCart([{ sku: 'A1', price: 100 }]), 'WELCOME5').discount).toBe(5); });\n  it('rejects expired coupons', () => {\n    const cart = makeCart([{ sku: 'A1', price: 100 }]);\n    const res = applyCoupon(cart, 'XMAS10');\n    expect(res.discount).toBe(0);\n  });\n});\n",
  "README.md": "# shop-api\n\nExpress + Postgres shop backend.\n\n" + Array.from({ length: 30 }, (_, k) => "- Section " + k + ": " + pick(["deployment", "env vars", "migrations", "testing", "coupons", "payments"]) + " notes and conventions for contributors.").join("\n") + "\n",
};
for (const [p, s] of Object.entries(files)) put("repo/" + p, s);
put("repo/package.json", JSON.stringify({ name: "shop-api", version: "2.4.0", type: "module", scripts: { test: "vitest run", dev: "tsx watch src/server.ts" }, dependencies: { express: "^4.21.0", pg: "^8.13.0", jsonwebtoken: "^9.0.2" }, devDependencies: { vitest: "^2.1.4", typescript: "^5.6.3" } }, null, 2) + "\n");

// ---------------- PR (before/after) ----------------
const before = { "src/services/cart.ts": files["src/services/cart.ts"], "src/services/orders.ts": files["src/services/orders.ts"], "src/routes/cart.ts": files["src/routes/cart.ts"], "src/services/payments.ts": files["src/services/payments.ts"], "src/services/users.ts": files["src/services/users.ts"] };
const after = { ...before };
after["src/services/cart.ts"] = before["src/services/cart.ts"].replace("  if (!coupon) return { ...cart, discount: 0 };", "  if (!coupon || coupon.expiresAt < Date.now()) return { ...cart, discount: 0 };\n  if (cart.items.length === 0) return { ...cart, discount: 0 };");
after["src/routes/cart.ts"] = before["src/routes/cart.ts"].replace("String(req.body.code ?? '')", "code").replace("  const cart = await loadCart(req.params.id);", "  const code = String(req.body.code ?? '').trim().toUpperCase();\n  if (!code) return res.status(400).json({ error: 'code required' });\n  const cart = await loadCart(req.params.id);");
after["src/services/orders.ts"] = before["src/services/orders.ts"].replace("export async function refundOrder(input: Record<string, unknown>) {\n  const started = Date.now();", "export async function refundOrder(input: Record<string, unknown>) {\n  const started = Date.now();\n  if (typeof input.amount === 'number' && input.amount <= 0) throw new Error('refund amount must be positive');");
after["src/services/payments.ts"] = before["src/services/payments.ts"].replace(/  /g, "    "); // formatting-only (2 -> 4 spaces)
after["src/services/users.ts"] = before["src/services/users.ts"].replace(/'/g, "\""); // formatting-only (quotes)
for (const [p, s] of Object.entries(before)) put("pr/before/" + p, s);
for (const [p, s] of Object.entries(after)) put("pr/after/" + p, s);

// ---------------- Unreal ----------------
put("unreal/Source/Arena/Arena.Build.cs", "// Copyright Arena Studio\nusing UnrealBuildTool;\n\npublic class Arena : ModuleRules\n{\n\tpublic Arena(ReadOnlyTargetRules Target) : base(Target)\n\t{\n\t\tPCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;\n\t\tPublicDependencyModuleNames.AddRange(new string[] { \"Core\", \"CoreUObject\", \"Engine\", \"InputCore\" });\n\t\tPrivateDependencyModuleNames.AddRange(new string[] { \"Slate\", \"SlateCore\" });\n\t}\n}\n");
const uprops = Array.from({ length: 18 }, (_, k) => "\tUPROPERTY(EditAnywhere, BlueprintReadWrite, Category = \"Arena|Stats\")\n\tfloat Stat" + k + " = " + num(0, 100, 1) + "f;\n").join("\n");
put("unreal/Source/Arena/ArenaCharacter.h", "#pragma once\n\n#include \"CoreMinimal.h\"\n#include \"GameFramework/Character.h\"\n#include \"InputActionValue.h\"\n#include \"ArenaCharacter.generated.h\"\n\nclass UInputMappingContext;\nclass UInputAction;\n\nUCLASS(config=Game)\nclass ARENA_API AArenaCharacter : public ACharacter\n{\n\tGENERATED_BODY()\n\npublic:\n\tAArenaCharacter();\n\n\tUPROPERTY(EditAnywhere, BlueprintReadOnly, Category = Input)\n\tUInputMappingContext* DefaultMappingContext;\n\n\tUPROPERTY(EditAnywhere, BlueprintReadOnly, Category = Input)\n\tUInputAction* MoveAction;\n\n\tUFUNCTION(BlueprintCallable, Category = \"Arena\")\n\tvoid Dash(float Strength);\n\n" + uprops + "\nprotected:\n\tvirtual void SetupPlayerInputComponent(class UInputComponent* PlayerInputComponent) override;\n\tvoid Move(const FInputActionValue& Value);\n};\n");
put("unreal/Source/Arena/ArenaCharacter.cpp", "#include \"ArenaCharacter.h\"\n#include \"EnhancedInputComponent.h\"\n#include \"EnhancedInputSubsystems.h\"\n\nAArenaCharacter::AArenaCharacter()\n{\n\tPrimaryActorTick.bCanEverTick = true;\n}\n\nvoid AArenaCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)\n{\n\tSuper::SetupPlayerInputComponent(PlayerInputComponent);\n\tif (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))\n\t{\n\t\tEIC->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AArenaCharacter::Move);\n\t}\n}\n\nvoid AArenaCharacter::Move(const FInputActionValue& Value)\n{\n\tconst FVector2D Axis = Value.Get<FVector2D>();\n\tAddMovementInput(GetActorForwardVector(), Axis.Y);\n\tAddMovementInput(GetActorRightVector(), Axis.X);\n}\n\nvoid AArenaCharacter::Dash(float Strength)\n{\n\tLaunchCharacter(GetActorForwardVector() * Strength, true, false);\n}\n" + Array.from({ length: 14 }, (_, k) => "\nvoid AArenaCharacter::Helper" + k + "()\n{\n\t// gameplay helper " + k + "\n\tStat" + k + " = FMath::Clamp(Stat" + k + " + " + num(0, 2) + "f, 0.f, 100.f);\n}\n").join(""));
const ubt = ["Using bundled DotNet SDK version: 6.0.302", "Running UnrealBuildTool: dotnet \"../../Engine/Binaries/DotNET/UnrealBuildTool/UnrealBuildTool.dll\" ArenaEditor Linux Development -Project=/home/dev/Arena/Arena.uproject", "Log file: /home/dev/.config/Epic/UnrealBuildTool/Log.txt", "Determining max actions to execute in parallel (16 physical cores, 32 logical cores)", "Building ArenaEditor..."];
for (let k = 0; k < 620; k++) ubt.push("[" + (k + 1) + "/640] Compile [x64] " + pick(["Module.Engine", "Module.CoreUObject", "Module.Arena", "Module.Slate", "SharedPCH.Engine.Cpp20"]) + "." + (k % 40 + 1) + ".cpp");
for (let k = 0; k < 160; k++) ubt.push("Parsing headers for ArenaEditor  Running Internal UnrealHeaderTool /home/dev/Arena/Arena.uproject /home/dev/Arena/Intermediate/Build/Linux/ArenaEditor/Development/ArenaEditor.uhtmanifest -LogCmds=\"loginit warning, logexit warning, logdatabase error\" chunk " + k);
ubt.push("[639/640] Link [x64] libUnrealEditor-Arena.so", "ld.lld: error: undefined symbol: UEnhancedInputComponent::BindAction(UInputAction const*, ETriggerEvent, UObject*, FName)", ">>> referenced by ArenaCharacter.cpp:15 (/home/dev/Arena/Source/Arena/ArenaCharacter.cpp:15)", ">>>               /home/dev/Arena/Intermediate/Build/Linux/x64/UnrealEditor/Development/Arena/ArenaCharacter.cpp.o:(AArenaCharacter::SetupPlayerInputComponent(UInputComponent*))", "ld.lld: error: undefined symbol: UEnhancedInputComponent::StaticClass()", ">>> referenced by ArenaCharacter.cpp:13", "clang++: error: linker command failed with exit code 1 (use -v to see invocation)", "Total time in Parallel executor: 412.33 seconds", "Total execution time: 418.90 seconds", "Result: Failed (OtherCompilationError)");
put("unreal/Saved/Logs/UBT-ArenaEditor.log", ubt.join("\n") + "\n");

// ---------------- SQL ----------------
const tables = ["users", "accounts", "sessions", "products", "categories", "product_categories", "inventory", "warehouses", "orders", "order_items", "payments", "refunds", "shipments", "carriers", "addresses", "coupons", "coupon_redemptions", "reviews", "review_votes", "wishlists", "carts", "cart_items", "audit_log", "feature_flags", "webhooks", "webhook_deliveries", "api_keys", "teams", "team_members", "invoices", "invoice_lines", "tax_rates", "currencies", "exchange_rates", "notifications", "email_templates", "jobs", "job_runs", "search_index", "tags", "product_tags", "media", "price_history", "suppliers", "purchase_orders", "purchase_order_lines", "returns", "return_items", "loyalty_points", "gift_cards"];
const sql = tables.map((tb, k) => {
  const fk = tb === "order_items" ? ",\n  order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,\n  product_id bigint NOT NULL REFERENCES products(id)" : tb === "orders" ? ",\n  user_id bigint NOT NULL REFERENCES users(id)" : k > 2 ? ",\n  " + pick(tables).replace(/s$/, "") + "_id bigint" : "";
  const cols = Array.from({ length: 6 + (k % 7) }, (_, c) => "  " + pick(["status", "name", "notes", "meta", "amount", "qty", "code", "region", "kind", "source", "label"]) + "_" + c + " " + pick(["text", "integer", "numeric(12,2)", "jsonb", "boolean DEFAULT false", "timestamptz"])).join(",\n");
  return "CREATE TABLE " + tb + " (\n  id bigserial PRIMARY KEY" + fk + ",\n" + cols + ",\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX " + tb + "_created_at_idx ON " + tb + " (created_at);\n" + (k % 3 === 0 ? "COMMENT ON TABLE " + tb + " IS 'Owned by the " + pick(["commerce", "platform", "growth", "finance"]) + " team';\n" : "");
}).join("\n");
put("sql/schema.sql", sql);
put("sql/slow-query.sql", "SELECT p.id, p.name_1, sum(oi.qty_2) AS units\nFROM order_items oi\nJOIN orders o ON o.id = oi.order_id\nJOIN products p ON p.id = oi.product_id\nWHERE o.created_at > now() - interval '30 days'\nGROUP BY p.id, p.name_1\nORDER BY units DESC\nLIMIT 20;\n");
console.log("fixtures generated in", ROOT);
