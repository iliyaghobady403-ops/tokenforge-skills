---
name: context-checkpoint
description: "Compress a long session into a dense checkpoint so work can continue after /compact, /clear, or a new chat. Use when the context window passes ~60%, before switching tasks, or before handing off to another agent."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Context Checkpoint

Long sessions die from accumulated history, not from the current task. A 300-token checkpoint can replace 60k tokens of transcript.

## When to use
- Context above ~60%, or the agent starts repeating reads.
- Before `/compact`, `/clear`, a new chat, or a sub-agent hand-off.
- At natural milestones (tests green, PR opened).

## Protocol
1. **Write the checkpoint file** `.agent/checkpoint.md` using the template; keep it under 400 tokens.
2. **Include only durable facts**: goal, decisions, file:line anchors, commands that work, open questions, next 3 steps.
3. **Exclude** raw logs, full code, dead-end explorations (one line: "ruled out X because Y").
4. **Compact/clear**, then resume with: "Read .agent/checkpoint.md and continue from NEXT."
5. **Update, don't append**: overwrite stale lines so the file never grows unbounded.

## Do
- Use exact identifiers and paths; they are cheap and unambiguous.
- Record the verification command and its last result.
- Commit or stash work before clearing so the diff is the source of truth.

## Don't
- Don't write narrative ("First I looked at..."). Write state.
- Don't keep more than 3 open questions; resolve or drop the rest.
- Don't paste the checkpoint into chat each turn; reference the file.

## Template
~~~markdown
# CHECKPOINT 2026-12-13 14:05
GOAL: fix coupon expiry (#482)
STATE: fix applied src/services/cart.ts:43; test added tests/cart.test.ts:38
DECISIONS: throw CouponError("expired") (matches API spec docs/api.md#coupons)
RULED OUT: timezone bug (Date.now is UTC in both paths)
VERIFY: npm test -- cart -> PASS (12/12)
NEXT: 1) update CHANGELOG 2) run full suite 3) open PR
~~~
