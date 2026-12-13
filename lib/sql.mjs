// sql-surgeon: keep only DDL for tables a query touches (+ their FK targets).
export function splitStatements(sql) { return String(sql).split(/;\s*\n/).map((s) => s.trim()).filter(Boolean); }

export function tablesInQuery(q) {
  const t = new Set();
  for (const m of String(q).matchAll(/\b(from|join|update|into|table)\s+("?[\w.]+"?)/gi)) t.add(m[2].replace(/"/g, "").split(".").pop().toLowerCase());
  return t;
}

export function sliceSchema(schema, query, { followFk = true } = {}) {
  const stmts = splitStatements(schema);
  const want = tablesInQuery(query);
  const ddl = new Map();
  for (const s of stmts) {
    const m = s.match(/^create\s+(?:table|index|unique\s+index)\s+(?:if not exists\s+)?(?:\w+\s+on\s+)?("?[\w.]+"?)/i);
    const idx = s.match(/^create\s+(?:unique\s+)?index\s+\S+\s+on\s+("?[\w.]+"?)/i);
    const name = (idx ? idx[1] : m ? m[1] : "").replace(/"/g, "").split(".").pop().toLowerCase();
    if (!name) continue;
    if (!ddl.has(name)) ddl.set(name, []);
    ddl.get(name).push(s);
  }
  if (followFk) for (const t of [...want]) for (const s of ddl.get(t) || []) for (const m of s.matchAll(/references\s+("?[\w.]+"?)/gi)) want.add(m[1].replace(/"/g, "").split(".").pop().toLowerCase());
  const kept = [...want].filter((t) => ddl.has(t));
  return { tables: kept, total: ddl.size, sql: kept.map((t) => ddl.get(t).join(";\n") + ";").join("\n\n") };
}
