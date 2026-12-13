#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SCENARIOS, build } from "./scenarios.mjs";
const out = process.argv[2] || "/tmp/tokenforge-prompts";
mkdirSync(out, { recursive: true });
for (const s of SCENARIOS) { const p = build(s); writeFileSync(join(out, s.id + ".standard.txt"), p.standard); writeFileSync(join(out, s.id + ".tokenforge.txt"), p.tokenforge); }
console.log("wrote " + SCENARIOS.length * 2 + " prompts to " + out);
