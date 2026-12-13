import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parseSkill } from "../lib/skills.mjs";
import { countTokens } from "../lib/tokens.mjs";
import { outputs } from "../scripts/build.mjs";

const EXPECTED = ["context-router", "repo-navigator", "delta-coding", "debug-surgeon", "log-distiller", "context-checkpoint", "test-targeter", "architecture-slicer", "unity-lean", "godot-lean", "unreal-lean", "sql-surgeon", "devops-delta", "docs-on-demand", "review-delta"];
const dirs = readdirSync("skills");

test("all 15 skills exist", () => assert.deepEqual([...dirs].sort(), [...EXPECTED].sort()));

for (const d of EXPECTED) {
  test("skill " + d + " is well-formed and 300-800 tokens", () => {
    const md = readFileSync("skills/" + d + "/SKILL.md", "utf8");
    const { meta, body } = parseSkill(md);
    assert.equal(meta.name, d);
    assert.ok(["Core", "Debugging", "Game Dev", "Data/DevOps"].includes(meta.category), meta.category);
    assert.ok(meta.description.length > 60 && /use (when|at|for|whenever|after)/i.test(meta.description), "description needs a trigger");
    assert.match(md, /^description: ".*"$/m, "description must be quoted YAML");
    assert.deepEqual(meta.agents, ["claude-code", "codex", "cursor", "windsurf"]);
    for (const h of ["## When to use", "## Do", "## Don't"]) assert.ok(body.includes(h), d + " missing " + h);
    assert.ok(/## Protocol/.test(body), "protocol section");
    assert.ok((body.match(/~~~/g) || []).length >= 2, "has a compact command/template block");
    const t = countTokens(md);
    assert.ok(t >= 300 && t <= 800, d + " has " + t + " tokens");
  });
}

test("generated manifest and web data are up to date", () => {
  const out = outputs();
  for (const [f, s] of Object.entries(out)) assert.equal(readFileSync(f, "utf8"), s, f + " is stale: run npm run build");
  const m = JSON.parse(out["skills-manifest.json"]);
  assert.equal(m.count, 15);
  assert.equal(m.creator.url, "https://t.me/qyyur");
  for (const s of m.skills) assert.match(s.permalink, /^https:\/\/github\.com\/iliyaghobady403-ops\/tokenforge-skills\/blob\/main\/skills\//);
});

test("README and UI credit @qyyur", () => {
  assert.match(readFileSync("README.md", "utf8"), /\[@qyyur\]\(https:\/\/t\.me\/qyyur\)/);
  assert.match(readFileSync("index.html", "utf8"), /href="https:\/\/t\.me\/qyyur"/);
});

test("index.html is self-contained (no external scripts, styles or fonts)", () => {
  const html = readFileSync("index.html", "utf8");
  assert.ok(!/<(script|link)[^>]+(src|href)="https?:/i.test(html));
  assert.match(html, /Content-Security-Policy/);
  for (const f of ["web/app.js", "web/styles.css"]) assert.ok(!/https?:\/\/(fonts|cdn|unpkg|jsdelivr)/.test(readFileSync(f, "utf8")), f);
});
