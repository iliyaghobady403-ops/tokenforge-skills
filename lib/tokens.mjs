// Deterministic, dependency-free token estimator.
// Uses an o200k/cl100k-style pre-tokenizer and per-piece BPE heuristics.
// Calibrated against tiktoken o200k_base on the bundled fixtures (see benchmarks/README.md).
const PIECE = /'(?:[sdmt]|ll|ve|re)|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;

function wordTokens(w) {
  const core = w.replace(/^[^\p{L}]/u, "");
  const n = core.length;
  if (/[^\x00-\x7f]/.test(core)) return Math.max(1, Math.ceil(n / 2));
  // camelCase / PascalCase humps usually split
  const humps = (core.match(/[A-Z][a-z]+|[a-z]+|[A-Z]+(?![a-z])/g) || [core]);
  let t = 0;
  for (const h of humps) t += h.length <= 7 ? 1 : Math.ceil(h.length / 6);
  return Math.max(1, t);
}

/** Estimate the number of tokens in a string. */
export function countTokens(text) {
  if (!text) return 0;
  let total = 0;
  for (const m of String(text).matchAll(PIECE)) {
    const p = m[0];
    if (/\p{L}/u.test(p)) total += wordTokens(p);
    else if (/^\p{N}+$/u.test(p)) total += 1;
    else if (/^\s+$/.test(p)) total += p.includes("\n") ? Math.max(1, Math.ceil(p.replace(/[^\n]/g, "").length / 2)) : 1;
    else total += Math.max(1, Math.ceil(p.trim().length / 3));
  }
  return total;
}

export function formatTokens(n) {
  return n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e4 ? (n / 1e3).toFixed(1) + "k" : String(n);
}
