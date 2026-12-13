---
name: godot-lean
description: "Low-token Godot 4 workflow: extract node trees, scripts, and signal connections from .tscn files and make targeted GDScript edits. Use for Godot signal, node path, scene, or GDScript bugs and refactors."
category: Game Dev
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Godot Lean

`.tscn` files mix the node tree with serialized resources (meshes, theme data, animation tracks). For most tasks you only need `[node]` headers, `script =` lines, and `[connection]` entries.

## When to use
- Signal not firing, "Node not found", wrong `$NodePath` / `%UniqueName`.
- Renaming signals, methods, or nodes across scenes.
- GDScript changes in a single script or autoload.

## Protocol
1. **Ignore** `.godot/`, `*.import`, `.import/`, exported builds, and `*.res` binaries.
2. **Scene skeleton**: list `[node name= type= parent=]` headers and `[connection signal= from= to= method=]` lines only.
3. **Script map**: `extends`, `class_name`, `signal`, `@export`, `@onready`, and `func` lines with numbers.
4. **Cross-check**: every connection's `method` must exist in the target node's script; every `$Path` in scripts must exist in the skeleton.
5. **Edit surgically**: change the `func`, the `signal` declaration, and each `[connection]` line; prefer `signal.connect(callable)` in code for new wiring (diff-friendly).
6. **Verify** headless: `godot --headless --check-only --script res://path.gd` or run the scene's test.

## Do
- `npx tokenforge inspect scenes/player.tscn` prints the node tree + connections.
- Use typed GDScript (`func take_damage(amount: int) -> void`) so the parser catches mistakes.
- For signal renames, update declarations, `emit` calls, code connects, and `.tscn` connections in one pass.

## Don't
- Don't open `.tscn`/`.tres` whole when they embed SubResources; grep headers.
- Don't hand-edit `uid=` or resource ids.
- Don't use `get_node()` string paths built at runtime for new code.

## Compact commands
~~~bash
rg -n "^\[(node|connection|ext_resource)" scenes/player.tscn
rg -n "^(extends|class_name|signal|@export|@onready|func|static func)" scripts/player.gd
rg -n "health_changed" -g "*.gd" -g "*.tscn"
godot --headless --check-only --script res://scripts/player.gd
~~~

## Output template
~~~text
Player: CharacterBody2D script=res://scripts/player.gd
  Hurtbox: Area2D | Hurtbox.area_entered -> .::_on_hurtbox_area_entered
MISMATCH: HUD connects player.health_changed -> hud.gd::_on_health_changed (missing; found _on_player_health_changed)
~~~
