// log-distiller: collapse noisy logs into the few lines an agent needs.
const SIGNAL = /(\b(error|err!|fatal|failed|failure|fail|panic|traceback|denied|refused|timed? ?out|segmentation|undefined (reference|symbol)|cannot|could not|unresolved|not found)\b|\w*Exception\b|\bassert\w*|\b(LNK|CS|C)\d{4}\b|\u00d7 |\u276f |[\w/.-]+\.(ts|tsx|js|mjs|py|cs|go|rs|cpp|h|gd|java|kt):\d+:\d+)/i;
const NOISE = /\b(debug|trace|verbose)\b|^\s*$|\u2713|^\s*(at node:internal|at Module\.|at Object\.<anonymous> \(node:)/i;
const STACK = /^\s+(at |File "|in |#\d+ |\[0x|\u276f )|\(at [^)]*:\d+\)|^\s*\d+\|/;

/** Normalize volatile parts so repeated lines collapse. */
export function signature(line) {
  return line
    .replace(/^\s*\[?\d{4}-\d\d-\d\d[T ][\d:.]+Z?\]?\s*/, "")
    .replace(/^\s*\[?\d\d:\d\d:\d\d(\.\d+)?\]?\s*/, "")
    .replace(/0x[0-9a-f]+/gi, "0x#")
    .replace(/\b[0-9a-f]{8,}\b/gi, "#hex")
    .replace(/\b\d+(\.\d+)?(ms|s|kb|mb|%)?\b/gi, "#")
    .trim();
}

/**
 * Distill a log. Keeps signal lines (+context), first frames of each stack,
 * collapses repeats, and appends a tail for the final summary.
 */
export function distill(text, { context = 1, frames = 4, tail = 6, maxLines = 80 } = {}) {
  const lines = String(text).split(/\r?\n/);
  const keep = new Set();
  lines.forEach((l, i) => {
    if (SIGNAL.test(l) && !NOISE.test(l)) {
      for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) keep.add(j);
      let f = 0;
      for (let j = i + 1; j < lines.length && STACK.test(lines[j]); j++) if (f++ < frames) keep.add(j);
    }
  });
  for (let j = Math.max(0, lines.length - tail); j < lines.length; j++) keep.add(j);
  const seen = new Map();
  const out = [];
  [...keep].sort((a, b) => a - b).forEach((i) => {
    const l = lines[i];
    if (!l.replace(/^\s*\[?\d{4}-\d\d-\d\d[T ][\d:.]+Z?\]?/, "").trim()) return;
    const sig = signature(l);
    if (seen.has(sig)) { seen.get(sig).count++; return; }
    const entry = { line: i + 1, text: l.trimEnd(), count: 1 };
    seen.set(sig, entry);
    out.push(entry);
  });
  const shown = out.slice(0, maxLines);
  const body = shown.map((e) => "L" + e.line + (e.count > 1 ? " (x" + e.count + ")" : "") + ": " + e.text.replace(/^\s*\[?\d{4}-\d\d-\d\d[T ][\d:.]+Z?\]?\s?/, "").trim().slice(0, 240));
  const header = "# distilled " + lines.length + " lines -> " + shown.length + " unique signal lines" + (out.length > maxLines ? " (" + (out.length - maxLines) + " more omitted)" : "");
  return [header, ...body].join("\n");
}
