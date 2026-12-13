---
name: unity-lean
description: "Low-token Unity workflow: read C# by symbol, map assemblies from .asmdef, and slice .unity/.prefab YAML by GameObject or script GUID instead of dumping megabyte scene files. Use for any Unity bug, feature, or refactor."
category: Game Dev
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Unity Lean

Unity scenes and prefabs are YAML documents, often 1-20 MB. One GameObject is usually 30-80 lines. Never put a whole scene, `Library/`, or the full Editor.log into context.

## When to use
- NullReferenceException / MissingReferenceException / missing script.
- Inspector wiring problems, prefab overrides, serialized field bugs.
- C# gameplay changes across assemblies.

## Protocol
1. **Ignore** `Library/ Temp/ Logs/ obj/ Build*/ UserSettings/ *.unitypackage`.
2. **Logs**: distill `Editor.log` / Player.log with `log-distiller`; keep the first exception and the top project frame (`Assets/...cs:line`).
3. **Code by symbol**: outline the script, then read only the failing method.
4. **Assemblies**: read `*.asmdef` `name` + `references` to know what can see what (compile errors CS0246 are often a missing asmdef reference).
5. **Scene slice by GUID**: get the script GUID from `Script.cs.meta`, then extract only GameObjects whose `m_Script` uses it, with their serialized fields. `{fileID: 0}` on a reference field = unassigned in the Inspector.
6. **Fix** in code (`[RequireComponent]`, `GetComponent` in `Awake`, null-guard with a clear error) or tell the user the exact Inspector field to assign. Edit YAML only for trivial, reviewed changes.

## Do
- `npx tokenforge inspect Assets/Scenes/Level01.unity --guid <guid>` for a GUID slice.
- `rg -n "guid: <guid>" Assets -g "*.unity" -g "*.prefab" -l` to find every usage.
- Use `Debug.LogError($"...{name}", this)` to get object context in one line.

## Don't
- Don't open `.unity`, `.prefab`, `.asset`, `.anim`, or `.mat` files whole.
- Don't regenerate or reformat scene YAML; Unity re-serializes it and the diff explodes.
- Don't paste `ProjectSettings/*.asset`; read single keys with `rg`.

## Compact commands
~~~bash
rg -n "^guid:" Assets/Scripts/PlayerController.cs.meta
rg -n "\b(class|void|public|private|\[SerializeField\])\b" Assets/Scripts/PlayerController.cs
rg -o '"(name|references)":[^\]]*\]?' Assets/**/*.asmdef
rg -n -i -m 20 "exception|error CS|missing" ~/.config/unity3d/Editor.log
~~~

## Slice template
~~~text
GameObject 'Player' &1840211366 components=[Transform,Rigidbody2D,MonoBehaviour]
  body: {fileID: 0}      <- unassigned
  jumpForce: 7.5
FIX: add [RequireComponent(typeof(Rigidbody2D))] + body ??= GetComponent<Rigidbody2D>() in Awake
~~~
