// unreal-lean: module deps from *.Build.cs and compiler/linker errors from UBT logs.
export function buildCsDeps(text) {
  const out = {};
  for (const m of String(text).matchAll(/(Public|Private)(Dependency|IncludePath)ModuleNames\.AddRange\(\s*new string\[\]\s*\{([^}]*)\}/g))
    (out[m[1] + m[2]] ||= []).push(...[...m[3].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  const mod = (String(text).match(/class\s+(\w+)\s*:\s*ModuleRules/) || [])[1] || "?";
  return { module: mod, ...out };
}

export function ubtErrors(log, { max = 30 } = {}) {
  const seen = new Set(); const out = [];
  for (const l of String(log).split(/\r?\n/)) {
    if (!/(error|fatal error|warning C4|LNK\d{4}|unresolved external)/i.test(l) || /Intermediate[\\/].*\.gen\.cpp.*note/i.test(l)) continue;
    if (/^\s*(Log\w+: Display|Using|Determining|Building|Parsing)/.test(l)) continue;
    const key = l.replace(/\(\d+\)/g, "(#)").replace(/\d+/g, "#");
    if (seen.has(key)) continue; seen.add(key); out.push(l.trim());
    if (out.length >= max) break;
  }
  return out.join("\n");
}
