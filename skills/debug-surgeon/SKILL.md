---
name: debug-surgeon
description: "Hypothesis-driven debugging that reads only the code on the failing path. Use when a bug, crash, exception, or wrong output is reported and you need a root cause without exploring the whole codebase."
category: Debugging
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Debug Surgeon

Debugging by browsing burns context. Debug by narrowing: one symptom, one path, one hypothesis at a time.

## When to use
- Stack traces, exceptions, crashes, wrong values, flaky behaviour.

## Protocol
1. **Pin the symptom**: exact message, file:line of the top in-project frame, input that triggers it. Distill logs first with `log-distiller`.
2. **Read the frame, not the file**: the failing function plus 10 lines around the line number.
3. **List at most 3 hypotheses**, ranked by likelihood, each with the one check that would falsify it.
4. **Run the cheapest check** (print, assert, single test, REPL one-liner). Never run the whole suite here.
5. **Fix with a delta** (see `delta-coding`), add/adjust one regression test, re-run only that test.
6. Stop after 3 failed hypotheses: summarize evidence and ask, rather than widening the search blindly.

## Do
- Follow the data backwards: where was the null/wrong value assigned?
- Use `git log -L <start>,<end>:<file>` or `git blame -L` for "it used to work".
- Keep an evidence table of hypothesis -> check -> result.

## Don't
- Don't read callers more than 2 levels up without a reason.
- Don't add broad try/catch or null-checks that hide the root cause.
- Don't paste full stack traces back; quote the top 3 project frames.

## Evidence template
~~~text
SYMPTOM: NullReferenceException PlayerController.Update (PlayerController.cs:42)
H1 body not assigned in scene  -> check: unity-lean slice script GUID -> CONFIRMED (body: {fileID: 0})
H2 destroyed at runtime        -> skipped
FIX: RequireComponent + GetComponent fallback in Awake | TEST: PlayModeTests.Jump PASS
~~~
