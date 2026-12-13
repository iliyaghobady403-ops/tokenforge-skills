// unity-lean: slice Unity YAML scenes/prefabs by GameObject or script GUID.
export const UNITY_CLASS = { 1: "GameObject", 4: "Transform", 20: "Camera", 23: "MeshRenderer", 33: "MeshFilter", 50: "Rigidbody2D", 54: "Rigidbody", 61: "BoxCollider2D", 65: "BoxCollider", 82: "AudioSource", 95: "Animator", 108: "Light", 114: "MonoBehaviour", 212: "SpriteRenderer", 222: "CanvasRenderer", 223: "Canvas", 224: "RectTransform", 1001: "PrefabInstance" };

/** Parse a Unity YAML file into documents { classId, type, fileId, body }. */
export function parseUnityYaml(text) {
  text = String(text);
  const docs = [];
  const re = /^--- !u!(\d+) &(-?\d+)[^\n]*\n/gm;
  const marks = [...text.matchAll(re)];
  marks.forEach((m, i) => {
    const start = m.index + m[0].length;
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
    const classId = Number(m[1]);
    docs.push({ classId, type: UNITY_CLASS[classId] || "Class" + classId, fileId: m[2], body: text.slice(start, end) });
  });
  return docs;
}

const field = (body, key) => { const m = body.match(new RegExp("^\\s*" + key + ":\\s*(.*)$", "m")); return m ? m[1].trim() : null; };

/** Build an index of GameObjects with their components. */
export function indexScene(text) {
  const docs = parseUnityYaml(text);
  const byId = new Map(docs.map((d) => [d.fileId, d]));
  const objects = docs.filter((d) => d.classId === 1).map((d) => {
    const comps = [...d.body.matchAll(/component: \{fileID: (-?\d+)\}/g)].map((m) => byId.get(m[1])).filter(Boolean);
    return { fileId: d.fileId, name: field(d.body, "m_Name"), active: field(d.body, "m_IsActive") !== "0", components: comps };
  });
  return { docs, byId, objects };
}

export const scriptGuid = (body) => { const m = body.match(/m_Script: \{fileID: \d+, guid: ([0-9a-f]{32})/); return m ? m[1] : null; };

/** Compact outline: one line per GameObject. */
export function sceneOutline(text, { limit = 400 } = {}) {
  const { objects, docs } = indexScene(text);
  const lines = objects.slice(0, limit).map((o) => o.name + (o.active ? "" : " (inactive)") + " [" + o.components.map((c) => c.type === "MonoBehaviour" ? "MB:" + (scriptGuid(c.body) || "?").slice(0, 8) : c.type).join(",") + "]");
  return "# scene: " + docs.length + " docs, " + objects.length + " GameObjects\n" + lines.join("\n");
}

/** Return only the GameObjects using a script GUID, with that component's serialized fields; flags unassigned refs. */
export function sliceByScript(text, guid) {
  const { objects } = indexScene(text);
  const out = [];
  for (const o of objects) {
    for (const c of o.components) {
      if (c.type !== "MonoBehaviour" || scriptGuid(c.body) !== guid) continue;
      const fields = c.body.split("\n").filter((l) => /^  [a-zA-Z_]\w*:/.test(l) && !/^  m_(ObjectHideFlags|CorrespondingSourceObject|PrefabInstance|PrefabAsset|GameObject|Enabled|EditorHideFlags|Script|Name|EditorClassIdentifier):/.test(l));
      const nulls = fields.filter((l) => /\{fileID: 0\}/.test(l)).map((l) => l.trim().split(":")[0]);
      out.push("GameObject '" + o.name + "' &" + o.fileId + " components=[" + o.components.map((x) => x.type).join(",") + "]\n" + fields.map((l) => "  " + l.trim()).join("\n") + (nulls.length ? "\n  !! unassigned refs: " + nulls.join(", ") : ""));
    }
  }
  return "# objects using script " + guid + ": " + out.length + "\n" + out.join("\n");
}

/** Read the guid from a .meta file. */
export const metaGuid = (meta) => (String(meta).match(/^guid: ([0-9a-f]{32})/m) || [])[1] || null;
