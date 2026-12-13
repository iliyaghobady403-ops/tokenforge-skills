---
name: repo-navigator
description: "Map an unfamiliar repository in under 1k tokens. Use when you need to find where a feature lives, understand project layout, or locate entry points without dumping files or recursive listings."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Repo Navigator

A repo map should cost less than one source file. Build it from manifests, a pruned tree, and symbol hits, never from full reads.

## When to use
- First contact with a repo, or a monorepo package you have not touched.
- "Where is X handled?" / "What calls Y?"
- Before planning a multi-file change.

## Protocol
1. **Manifests first** (head only): `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `*.csproj`, `project.godot`, `*.uproject`. Note language, scripts, entry points.
2. **Pruned tree**, depth 2, directories only, ignore build/vendor folders.
3. **Symbol map** for the area of interest: one line per exported class/function with line numbers.
4. **Call graph by search**: `rg -n "\bsymbolName\("` for callers; stop at 10 hits.
5. Write a **repo card** (template below) and reuse it; do not rebuild it later in the session.

## Do
- Use `git ls-files` (respects .gitignore) instead of `find`.
- Count before listing: `git ls-files | wc -l`.
- Prefer README "Architecture" sections over guessing.

## Don't
- Don't print lockfiles, generated code, minified bundles, or fixtures.
- Don't open more than 3 files before writing the repo card.
- Don't list tests unless the task is about tests.

## Compact commands
~~~bash
git ls-files | sed 's|/[^/]*$||' | sort | uniq -c | sort -rn | head -15   # hot dirs
git ls-files '*.ts' | xargs rg -n "^export (async )?(function|class|const) " | head -40
node -e "const p=require('./package.json');console.log(p.name,p.main,p.scripts)"
~~~

## Repo card template
~~~text
REPO: shop-api (TypeScript, Express, Prisma) | entry: src/server.ts
DIRS: src/routes(14) src/services(9) src/db(4) tests(22)
FLOW: route -> service -> prisma client | auth: src/middleware/auth.ts
HOTSPOT for task: src/services/cart.ts (applyCoupon L41)
~~~
