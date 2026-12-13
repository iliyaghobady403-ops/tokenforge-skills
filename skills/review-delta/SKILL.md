---
name: review-delta
description: "Review pull requests and AI-generated changes from the diff, changed-symbol outlines, and risk hot spots instead of reading every file in full. Use for code review, PR summaries, or auditing agent-written patches."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Review Delta

Reviewing a PR by opening every changed file in full costs 5-20x the diff. Review the diff, then pull context only where risk lives.

## When to use
- Reviewing a PR, branch, or agent-generated patch.
- Writing a PR description or release notes.

## Protocol
1. **Stat first**: `git diff --stat base...head`; classify files: logic, tests, config, generated, formatting-only.
2. **Skip noise**: lockfiles, snapshots, generated code, and whitespace-only hunks (`git diff -w`).
3. **Read the diff** with 3 lines of context, per file, logic files first.
4. **Pull context on demand**: for each changed function, the outline of its file and its callers (`rg -n "name("`), not whole files.
5. **Check risk hot spots**: auth, money, concurrency, migrations, input parsing, error handling, deleted tests.
6. **Write findings** as `file:line severity message`, max 10, most severe first; then a 3-line summary.

## Do
- Use `git diff -w -M --diff-filter=AMR` to cut whitespace and detect renames.
- Ask for a failing test for each bug you report.
- Note missing tests for new branches explicitly.

## Don't
- Don't restate the diff in prose.
- Don't nitpick formatting the linter handles.
- Don't approve changes to auth/payments without reading the full function.

## Compact commands
~~~bash
git diff --stat origin/main...HEAD
git diff -w -U3 origin/main...HEAD -- src/ ':!**/*.lock' ':!**/__snapshots__/**'
gh pr diff 128 --patch | npx tokenforge inspect -
~~~

## Findings template
~~~text
src/services/cart.ts:47 HIGH discount applied before expiry check -> expired coupons accepted
src/routes/cart.ts:22 MED  missing 400 for empty code (throws 500)
tests/: no test for coupon expiry boundary (==now)
SUMMARY: 1 high, 1 medium; logic +38 -12 in 3 files; formatting-only: 2 files skipped
~~~
