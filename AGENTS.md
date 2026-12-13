# AGENTS.md — tokenforge-skills

Created by [@qyyur](https://t.me/qyyur). Conventions for AI agents and humans working on this repo.

## Layout
- `skills/<name>/SKILL.md` — one skill per folder. Frontmatter: `name`, quoted `description` (must say when to use it), `category` (Core | Debugging | Game Dev | Data/DevOps), `agents`, `version`, `license`, `author`.
- `lib/` — zero-dependency extractors used by the CLI, benchmarks and the web app (ES modules, browser-safe except where noted).
- `benchmarks/` — `fixtures/generate.mjs` (deterministic fixtures), `scenarios.mjs`, `run.mjs`, `exact_tiktoken.py`.
- `index.html` + `web/` — the GitHub Pages app. `web/data.js` is generated.

## Rules
1. Skills stay between 300 and 800 tokens (tests enforce it). Prefer exact commands over prose.
2. Every skill has: When to use, Protocol, Do, Don't, and at least one `~~~` command/template block.
3. After editing skills or scenarios run `npm run build` (CI fails on stale generated files).
4. No runtime dependencies, no CDNs, no analytics. Node ≥ 18 for the CLI; Node 22 for the UI smoke test.
5. Benchmarks must stay honest: the standard prompt is what a naive agent would read, the lean prompt must be produced by code in `lib/`.

## Commands
~~~bash
npm test && npm run test:ui && npm run build:check
~~~

## Using these skills in your own project
Copy `skills/*/SKILL.md` into your agent's skills folder or run `npx -y github:iliyaghobady403-ops/tokenforge-skills install --all --agents-md`.
