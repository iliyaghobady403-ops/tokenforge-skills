#!/usr/bin/env node
// Reproducible benchmark: node benchmarks/run.mjs [--json] [--write]
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { countTokens } from "../lib/tokens.mjs";
import { SCENARIOS, build } from "./scenarios.mjs";

export function runBenchmarks() {
  return SCENARIOS.map((s) => {
    const p = build(s);
    const std = countTokens(p.standard), tf = countTokens(p.tokenforge);
    return { id: s.id, title: s.title, skills: s.skills, standardTokens: std, tokenforgeTokens: tf, standardChars: p.standard.length, tokenforgeChars: p.tokenforge.length, reductionPct: Math.round((1 - tf / std) * 1000) / 10 };
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = runBenchmarks();
  if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 2));
  else {
    const pad = (s, n) => String(s).padEnd(n), lp = (s, n) => String(s).padStart(n);
    console.log(pad("scenario", 36) + lp("standard", 10) + lp("tokenforge", 12) + lp("saved", 8));
    for (const r of rows) console.log(pad(r.title, 36) + lp(r.standardTokens, 10) + lp(r.tokenforgeTokens, 12) + lp(r.reductionPct + "%", 8));
    const S = rows.reduce((a, r) => a + r.standardTokens, 0), T = rows.reduce((a, r) => a + r.tokenforgeTokens, 0);
    console.log(pad("TOTAL", 36) + lp(S, 10) + lp(T, 12) + lp(Math.round((1 - T / S) * 1000) / 10 + "%", 8));
    console.log("\ntokens = built-in estimator (lib/tokens.mjs); exact o200k counts: python3 benchmarks/exact_tiktoken.py");
  }
  if (process.argv.includes("--write")) writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "results.json"), JSON.stringify(rows, null, 2) + "\n");
}
