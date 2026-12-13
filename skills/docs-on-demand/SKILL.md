---
name: docs-on-demand
description: "Fetch only the documentation section needed for an API, library, or framework version instead of pasting whole docs or guessing. Use when using an unfamiliar API, upgrading versions, or when the model's knowledge may be outdated."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Docs on Demand

Whole docs pages are 5-30k tokens. The answer is usually one signature, one option table, or one migration note, for one exact version.

## When to use
- New or rarely used API, breaking upgrade, deprecation warnings.
- The user mentions a version newer than your knowledge.

## Protocol
1. **Pin the version** from the lockfile/manifest (`npm ls <pkg>`, `pip show`, `go list -m`).
2. **Prefer local sources**: type definitions (`node_modules/<pkg>/dist/*.d.ts`), docstrings, `--help`, man pages, `llms.txt`.
3. **Fetch one section** of the official docs (anchor link or llms.txt entry) and quote at most 40 lines.
4. **Record** the fact as a one-line note with the URL and version.
5. **Re-check** after upgrades instead of reusing old notes.

## Do
- Read `CHANGELOG.md` between the two versions only (`sed -n '/## 5.0.0/,/## 4.9/p'`).
- Use `<cli> <cmd> --help | head -40` for CLI flags.
- Prefer `/llms.txt` and `/llms-full.txt` files when a project publishes them.

## Don't
- Don't paste entire READMEs or API references.
- Don't guess option names; one search is cheaper than a failed run.
- Don't trust blog posts over official docs for version-specific behaviour.

## Compact commands
~~~bash
npm ls zod --depth=0
rg -n "export declare function parse|safeParse" node_modules/zod/lib/types.d.ts | head
curl -s https://example.dev/llms.txt | rg -i "migration|v5" | head
python -c "import httpx, inspect; print(inspect.signature(httpx.Client.__init__))"
~~~

## Note template
~~~text
DOC: zod@3.23 safeParse(data) -> {success, data|error}; error.flatten() for field errors
SRC: node_modules/zod/lib/types.d.ts L412 | checked 2026-12-13
~~~
