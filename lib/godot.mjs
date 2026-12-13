// godot-lean: extract node tree, scripts and signal connections from .tscn files.
const attrs = (s) => Object.fromEntries([...s.matchAll(/(\w+)=("([^"]*)"|[^\s\]]+)/g)].map((m) => [m[1], m[3] ?? m[2]]));

export function parseTscn(text) {
  const ext = new Map(), nodes = [], connections = [];
  let cur = null;
  for (const line of String(text).split(/\r?\n/)) {
    const h = line.match(/^\[(\w+)\s*(.*)\]$/);
    if (h) {
      const a = attrs(h[2]);
      cur = null;
      if (h[1] === "ext_resource") ext.set(a.id, a);
      else if (h[1] === "node") { cur = { name: a.name, type: a.type || (a.instance ? "instance" : "?"), parent: a.parent ?? null, instance: a.instance || null, script: null, props: 0 }; nodes.push(cur); }
      else if (h[1] === "connection") connections.push(a);
      continue;
    }
    if (cur && /^\w+ = /.test(line)) {
      cur.props++;
      const sm = line.match(/^script = ExtResource\("?([^")]+)"?\)/);
      if (sm) cur.script = ext.get(sm[1])?.path || sm[1];
    }
  }
  return { ext, nodes, connections };
}

export function tscnOutline(text) {
  const { nodes, connections } = parseTscn(text);
  const depth = (n) => n.parent == null ? 0 : n.parent === "." ? 1 : n.parent.split("/").length + 1;
  const lines = nodes.map((n) => "  ".repeat(depth(n)) + n.name + ": " + n.type + (n.script ? " script=" + n.script : "") + (n.instance ? " (instance)" : ""));
  const conns = connections.map((c) => "  " + c.from + "." + c.signal + " -> " + c.to + "::" + c.method);
  return "# nodes (" + nodes.length + ")\n" + lines.join("\n") + "\n# connections (" + connections.length + ")\n" + conns.join("\n");
}
