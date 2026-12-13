---
name: context-router
description: "Decide what to load before reading anything. Use at the start of every task, or when the context window passes 50% full, to route the request to the smallest useful slice of code, logs, and docs."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Context Router

Most token waste happens in the first five tool calls: whole-file reads, recursive listings, and "let me look around". Route first, read second.

## When to use
- A new task arrives (bug, feature, review, question).
- You are about to call a read/list tool without a specific target.
- The conversation is above ~50% of the context window.

## Protocol
1. **Classify** the task in one line: `bug | feature | refactor | review | question | ops`.
2. **Name the anchors**: error text, symbol, file, route, test, or config key mentioned by the user. If none, ask one question or run one search, not a listing.
3. **Pick the cheapest probe** for each anchor, in this order:
   search (`rg -n`) -> symbol outline -> line range -> full file.
4. **Budget**: declare a read budget (default 6k tokens) and stop to re-plan when you hit it.
5. **Route to a specialist skill** when the anchor matches: logs -> `log-distiller`, failing test -> `test-targeter`, Unity/Godot/Unreal assets -> `*-lean`, SQL -> `sql-surgeon`, CI/infra -> `devops-delta`, PR -> `review-delta`.

## Do
- Search with fixed strings and file globs: `rg -n -F "NullReferenceException" -g "*.cs"`.
- Read ranges around hits: `sed -n '120,170p' src/foo.ts`.
- Keep a 3-line "working set" note: files, symbols, hypothesis.

## Don't
- Don't `cat` files over 300 lines; outline them first.
- Don't list `node_modules`, `Library/`, `Intermediate/`, `.godot/`, `dist/`, `vendor/`.
- Don't re-read a file you already have unless it changed.

## Compact commands
~~~bash
rg -n -F "<anchor>" --max-count 5 -g '!**/{node_modules,dist,Library,Intermediate,.godot}/**'
rg --files | rg -i '<feature>' | head -20
git log --oneline -5 -- <path>
~~~

## Output template
~~~text
ROUTE: bug | anchors: PlayerController.Update, NullReferenceException
PROBES: rg anchor (1) -> outline PlayerController.cs -> lines 30-60
SKILLS: log-distiller, unity-lean | BUDGET: 6k
~~~
