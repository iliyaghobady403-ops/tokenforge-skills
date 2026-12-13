<div align="center">

# TokenForge — Less context. More code.

**Benchmark-driven, token-efficient Agent Skills for Claude Code, Codex, Cursor, and Windsurf — including low-token Unity, Godot, and Unreal game development workflows.**

[![CI](https://github.com/iliyaghobady403-ops/tokenforge-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/iliyaghobady403-ops/tokenforge-skills/actions/workflows/ci.yml)
[![Live demo](https://img.shields.io/badge/demo-TokenForge%20Arena-10b981)](https://iliyaghobady403-ops.github.io/tokenforge-skills/)
![Skills](https://img.shields.io/badge/skills-15-10b981)
![Measured reduction](https://img.shields.io/badge/measured%20reduction-98.2%25-10b981)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**[Live demo → TokenForge Arena](https://iliyaghobady403-ops.github.io/tokenforge-skills/)** · Created by **[@qyyur](https://t.me/qyyur)**

<img src="docs/screenshots/hero.png" alt="TokenForge Arena: standard agent prompt (114,760 tokens) vs TokenForge skill prompt (666 tokens) for a Unity NullReferenceException" width="100%">

</div>

## Why

Coding agents waste most of their context on the first few reads: whole Unity scenes, 800-line CI logs, full-file rewrites, entire schema dumps. TokenForge is **15 short `SKILL.md` protocols (300–800 tokens each)** that teach the agent to load *slices* instead of *dumps*, plus a zero-dependency CLI that produces those slices and a benchmark you can re-run.

- **Measured, not claimed:** 7 reproducible scenarios, **98.2% fewer input tokens** overall (tiktoken `o200k_base`), 84–99% per scenario.
- **Game dev first-class:** `unity-lean`, `godot-lean`, `unreal-lean` — no more megabyte `.unity` / `.tscn` / UBT logs in context.
- **Works everywhere:** Claude Code skills, Codex skills, Cursor rules (`.mdc`), Windsurf rules, or a single `AGENTS.md`.
- **Zero dependencies:** Node ≥ 18 CLI, vanilla-JS web app, no CDNs, no trackers.

## Install

~~~bash
# any agent that supports the open skills format
npx skills add iliyaghobady403-ops/tokenforge-skills

# pick skills + agent with this repo's CLI (claude | codex | cursor | windsurf)
npx -y github:iliyaghobady403-ops/tokenforge-skills install unity-lean log-distiller delta-coding --agent claude

# no Node? plain shell
curl -fsSL https://raw.githubusercontent.com/iliyaghobady403-ops/tokenforge-skills/main/install.sh | sh -s -- --agent cursor unity-lean log-distiller
~~~

| Agent | Installed to |
|---|---|
| Claude Code | `.claude/skills/<name>/SKILL.md` |
| Codex | `.codex/skills/<name>/SKILL.md` |
| Cursor | `.cursor/rules/<name>.mdc` (description + `alwaysApply: false`) |
| Windsurf | `.windsurf/rules/<name>.md` |
| Anything else | `install --agents-md` appends an index to `AGENTS.md`, or download a combined `AGENTS.md` from the [web app](https://iliyaghobady403-ops.github.io/tokenforge-skills/#bundle) |

## The 15 skills

| Skill | Category | What it saves |
|---|---|---|
| [`context-router`](skills/context-router/SKILL.md) | Core | Routes each task to the smallest useful slice before any read |
| [`repo-navigator`](skills/repo-navigator/SKILL.md) | Core | Repo map in <1k tokens from manifests, pruned tree, symbol hits |
| [`delta-coding`](skills/delta-coding/SKILL.md) | Core | Search/replace & unified-diff edits instead of full-file rewrites (output tokens!) |
| [`context-checkpoint`](skills/context-checkpoint/SKILL.md) | Core | 300-token checkpoint file that survives `/compact` and `/clear` |
| [`architecture-slicer`](skills/architecture-slicer/SKILL.md) | Core | Interfaces, signatures and module edges instead of implementations |
| [`docs-on-demand`](skills/docs-on-demand/SKILL.md) | Core | One version-pinned docs section instead of whole pages |
| [`review-delta`](skills/review-delta/SKILL.md) | Core | PR review from diffs + risk hot spots, skipping formatting-only files |
| [`debug-surgeon`](skills/debug-surgeon/SKILL.md) | Debugging | Hypothesis-driven debugging on the failing path only |
| [`log-distiller`](skills/log-distiller/SKILL.md) | Debugging | 800-line logs → unique error lines + first frames + summary |
| [`test-targeter`](skills/test-targeter/SKILL.md) | Debugging | Run the affected tests only, read failures only |
| [`unity-lean`](skills/unity-lean/SKILL.md) | Game Dev | C# by symbol, `.asmdef` deps, `.unity`/`.prefab` YAML sliced by script GUID |
| [`godot-lean`](skills/godot-lean/SKILL.md) | Game Dev | `.tscn` node tree + signal connections, targeted GDScript edits |
| [`unreal-lean`](skills/unreal-lean/SKILL.md) | Game Dev | Headers + UCLASS/UFUNCTION metadata, `.Build.cs` deps, filtered UBT/linker errors |
| [`sql-surgeon`](skills/sql-surgeon/SKILL.md) | Data/DevOps | DDL for touched tables + FK targets + EXPLAIN, never full dumps |
| [`devops-delta`](skills/devops-delta/SKILL.md) | Data/DevOps | Failing CI step log + one config block, minimal infra deltas |

Machine-readable index: [`skills-manifest.json`](skills-manifest.json) (category, token size, compatible agents, permalinks).

## Benchmarks

Each scenario compares what a naive agent loads (**Standard**: the raw files/logs it would `cat`) with what the TokenForge protocol loads (**TokenForge**: the outputs of the skill's extractors on the same files). Both prompts include the same task text.

| Scenario | Skills | Standard (est.) | TokenForge (est.) | Standard (o200k) | TokenForge (o200k) | Reduction (o200k) |
|---|---|---:|---:|---:|---:|---:|
| Unity C# NullRef Bug | `log-distiller` + `unity-lean` + `debug-surgeon` | 114,760 | 666 | 117,448 | 651 | **99.4%** |
| Godot Signal Refactor | `godot-lean` + `delta-coding` | 12,054 | 609 | 12,071 | 664 | **94.5%** |
| 800-Line CI Failure Log | `log-distiller` + `test-targeter` | 27,455 | 326 | 27,213 | 358 | **98.7%** |
| Repo Dump vs Navigator + Delta | `repo-navigator` + `delta-coding` + `test-targeter` | 4,146 | 661 | 3,962 | 629 | **84.1%** |
| Multi-File PR Review | `review-delta` | 3,721 | 473 | 3,621 | 458 | **87.4%** |
| Unreal LNK / Undefined Symbol | `unreal-lean` + `log-distiller` | 21,002 | 250 | 23,043 | 235 | **99%** |
| SQL Slow Query (50-table schema) | `sql-surgeon` | 6,183 | 544 | 6,529 | 566 | **91.3%** |
| **Total** | | 189,321 | 3,529 | 193,887 | 3,561 | **98.2%** |

Reproduce:

~~~bash
node benchmarks/run.mjs                     # built-in estimator (zero deps)
node benchmarks/dump-prompts.mjs /tmp/tf    # write every prompt to disk
pip install tiktoken && python3 benchmarks/exact_tiktoken.py /tmp/tf   # exact o200k_base counts
~~~

**Honest scope:** fixtures in [`benchmarks/fixtures`](benchmarks/fixtures) are realistic but synthetic (generated deterministically by `generate.mjs`: a 180 KB Unity scene, a 1,355-line Editor.log, an 801-line GitHub Actions log, a UBT log, a 50-table schema, a TypeScript repo and a PR). The numbers measure the context loaded for the diagnostic step, not end-to-end task success or latency. Real projects are usually larger, so savings on scene and log dumps tend to be bigger, not smaller.

## CLI

~~~bash
node bin/tokenforge.mjs list [--category "Game Dev"] [--json]
node bin/tokenforge.mjs show unity-lean
node bin/tokenforge.mjs install --all --agent codex [--dir .] [--agents-md] [--dry-run]
node bin/tokenforge.mjs benchmark [--json]
node bin/tokenforge.mjs inspect Assets/Scenes/Level01.unity --guid 4f3a9c2b8e1d47a6b5c3d2e1f0a9b8c7
node bin/tokenforge.mjs inspect scenes/player.tscn
node bin/tokenforge.mjs inspect Source/Arena/Arena.Build.cs
node bin/tokenforge.mjs inspect schema.sql --query "select ... from orders join order_items ..."
gh run view 123 --log-failed | node bin/tokenforge.mjs inspect -
~~~

`inspect` prints the lean view on stdout and the token savings on stderr, so you can pipe it straight into an agent.

## TokenForge Arena (web app)

[iliyaghobady403-ops.github.io/tokenforge-skills](https://iliyaghobady403-ops.github.io/tokenforge-skills/) — served straight from `main`, no build step:

- **Skill Explorer** — search and filter by Core / Debugging / Game Dev / Data-DevOps; open any `SKILL.md` with its token count and copy it in one click.
- **Context-Efficiency Arena** — presets (Unity NullRef, Godot signal refactor, 800-line CI log, multi-file PR review, Unreal linker error, SQL slow query, repo bug fix) side by side with live token counters and a cost calculator with editable model prices.
- **Custom Bundle Installer** — tick skills, get the `npx skills` / `npx github:` / `curl` command for your agent, or download a `.zip` or a combined `AGENTS.md` (generated locally in your browser).

## FAQ

**How do I reduce token usage in Claude Code / Codex / Cursor?** Install `context-router`, `delta-coding`, `log-distiller` and `context-checkpoint`. They cut the biggest sources of waste: exploratory reads, full-file rewrites, raw logs and long histories.

**How do I stop an AI agent from reading huge Unity scene or prefab files?** Use `unity-lean`: get the script GUID from the `.meta` file and slice only the GameObjects that use it (`tokenforge inspect Level01.unity --guid <guid>`). `{fileID: 0}` marks an unassigned Inspector reference — the classic NullReferenceException.

**Does it work for Godot and Unreal?** Yes: `godot-lean` (node tree + `[connection]` lines from `.tscn`) and `unreal-lean` (`.Build.cs` module deps + filtered UBT/linker errors, never `Intermediate/` or `Saved/`).

**Are the token counts real?** The README table uses tiktoken `o200k_base`; the CLI and web app use a built-in estimator that tracks it within a few percent on these fixtures.

## Development

~~~bash
npm test               # node --test unit tests
npm run test:ui        # headless Chromium smoke test (zero console errors required)
npm run build          # regenerate skills-manifest.json + web/data.js after editing skills
npm run bench
~~~

See [`AGENTS.md`](AGENTS.md) for contributor/agent conventions and [`llms.txt`](llms.txt) for an LLM-friendly summary.

## Credits

Created by **[@qyyur](https://t.me/qyyur)** (Telegram). MIT licensed — PRs with new skills and benchmark scenarios are welcome.
