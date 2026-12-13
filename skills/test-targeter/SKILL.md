---
name: test-targeter
description: "Run only the tests affected by a change and read only failing assertions. Use after any code edit, when a test suite is slow or noisy, or when CI reports failures."
category: Debugging
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Test Targeter

Running the full suite after every edit floods context with passing output. Map the change to the smallest test set, run it quietly, read failures only.

## When to use
- After an edit, before claiming "done".
- When CI fails and you need to reproduce one failure locally.

## Protocol
1. **Map change -> tests**: same-name test file, then `rg -l "<changed symbol>" tests/`, then the framework's related-tests mode.
2. **Run quiet & filtered**, one file or one test name; capture to a file.
3. **Read failures only**: test name, assertion, expected/actual, top project frame.
4. **Fix, re-run the same filter**, then widen once (package or directory) before the full suite.
5. Run the full suite **once** at the end, distilled through `log-distiller`.

## Do
- Use reporter flags that print failures only.
- Pin flaky tests with a seed/retry flag and say so.
- Keep the exact reproduction command in the hand-off.

## Don't
- Don't paste passing test output.
- Don't run watch mode inside an agent session.
- Don't edit a test's expectation to make it pass without stating why the old expectation was wrong.

## Compact commands
~~~bash
npx vitest run tests/cart.test.ts -t "expired" --reporter=dot
npx jest --findRelatedTests src/services/cart.ts --silent
pytest -q -x tests/test_cart.py::test_expired --no-header -rN
go test ./internal/cart -run TestExpired -count=1
cargo test cart::expired -- --quiet
dotnet test --filter "FullyQualifiedName~CartTests.Expired" -v q
~~~

## Result template
~~~text
RAN: vitest tests/cart.test.ts -t expired | 1 failed
FAIL applyCoupon > rejects expired: expected 10 to equal 0 (tests/cart.test.ts:38)
~~~
