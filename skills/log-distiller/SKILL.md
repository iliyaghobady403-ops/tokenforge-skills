---
name: log-distiller
description: "Shrink large logs (CI, build, test, Unity Editor.log, Unreal UBT, server logs) to the unique error lines, first stack frames, and final summary. Use whenever a log or command output exceeds 100 lines."
category: Debugging
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Log Distiller

An 800-line CI log usually contains 3-10 lines that matter. Feed the agent those, with line numbers, and keep the raw log on disk.

## When to use
- Any tool output longer than 100 lines.
- Repeating warnings/exceptions (Unity console spam, retry loops).
- Before pasting a log into a prompt or an issue.

## Protocol
1. **Save raw output to a file**; never stream it into context: `cmd > /tmp/run.log 2>&1; echo "exit=$?"`.
2. **Count**: `wc -l /tmp/run.log`.
3. **Extract signal** lines (error|fail|exception|fatal|panic|denied|timeout|LNK|CS####) with 1 line of context.
4. **Collapse repeats** by normalizing timestamps, hex addresses, and numbers; show a `(xN)` count.
5. **Keep first 4 stack frames** under each exception and the last 6 lines (the summary).
6. Hand over at most 80 lines with original line numbers so you can `sed -n` back into the raw file.

## Do
- Use `npx tokenforge inspect build.log` (or the grep pipeline below) for a deterministic digest.
- Grep for the first failure, not the last: later errors are often cascades.
- Keep the exit code and the command line in the digest.

## Don't
- Don't paste ANSI colour codes, progress bars, or download logs.
- Don't summarize away exact error text; agents and search engines need the literal message.
- Don't distill away the test name or file:line.

## Compact commands
~~~bash
rg -n -i -m 60 "error|fail|exception|fatal|panic|timeout|denied" /tmp/run.log | awk '!seen[$0]++' | head -60
sed -n '412,430p' /tmp/run.log     # expand one hit
tail -n 6 /tmp/run.log
~~~

## Digest template
~~~text
# distilled 812 lines -> 9 unique signal lines (exit=1, cmd: npm test)
L644: FAIL tests/cart.test.ts > applyCoupon > rejects expired coupons
L651: AssertionError: expected 10 to equal 0
L655:   at tests/cart.test.ts:38:21
L806: Tests: 1 failed, 213 passed, 214 total
~~~
