// Symbol outline (line-numbered signatures) for C#, C++, GDScript, JS/TS, Python, Go, Rust.
const RULES = [
  /^\s*(public|private|protected|internal|static|export|async|abstract|override|virtual|sealed|partial|pub(\(crate\))?|func|fn|def|class|struct|enum|interface|type|signal|UCLASS|UFUNCTION|UPROPERTY|USTRUCT|namespace|impl|trait|extends|class_name)\b/,
  /^\s*(@export|@onready)\b/,
  /^\s*[A-Za-z_][\w:<>,*&\s]*\s+[A-Za-z_~][\w:]*\s*\([^;{}]*\)\s*(const)?\s*(override)?\s*(;|\{)?\s*$/,
];
const SKIP = /^\s*(return|if|for|while|switch|else|case|using|import|#include|\/\/|\/\*|\*)/;

export function outline(text, { maxLines = 200 } = {}) {
  const out = [];
  String(text).split(/\r?\n/).forEach((l, i) => {
    if (!l.trim() || SKIP.test(l) || /^\s*#/.test(l)) return;
    if (RULES.some((r) => r.test(l))) out.push(String(i + 1).padStart(4) + "| " + l.trim().replace(/\s*\{\s*$/, "").slice(0, 160));
  });
  return out.slice(0, maxLines).join("\n");
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Return the body of the first block (brace or indentation based) whose header declares name(. */
export function extractSymbol(text, name) {
  const lines = String(text).split(/\r?\n/);
  const re = new RegExp("\\b" + esc(name) + "\\s*\\(");
  const idx = lines.findIndex((l) => re.test(l) && !/;\s*$/.test(l) && !SKIP.test(l) && !/^\s+\w+\s*\(/.test(l.replace(/^\s*(func|def|static func)\s+/, "")) );
  if (idx < 0) return null;
  if (/:\s*$/.test(lines[idx]) && !/\{/.test(lines[idx])) { // python / gdscript
    const ind = lines[idx].match(/^\s*/)[0].length;
    let j = idx + 1;
    while (j < lines.length && (lines[j].trim() === "" || lines[j].match(/^\s*/)[0].length > ind)) j++;
    return { start: idx + 1, end: j, code: lines.slice(idx, j).join("\n").trimEnd() };
  }
  let depth = 0, opened = false, j = idx;
  for (; j < lines.length; j++) {
    for (const ch of lines[j]) { if (ch === "{") { depth++; opened = true; } else if (ch === "}") depth--; }
    if (opened && depth <= 0) break;
  }
  return { start: idx + 1, end: j + 1, code: lines.slice(idx, j + 1).join("\n") };
}
