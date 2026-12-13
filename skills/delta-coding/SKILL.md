---
name: delta-coding
description: "Write changes as minimal, targeted edits and diffs instead of rewriting whole files. Use for any code modification, especially in files over 100 lines or when output tokens are expensive."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Delta Coding

Output tokens cost 3-5x input tokens on most models. Rewriting a 400-line file to change 6 lines is the single most expensive habit an agent has.

## When to use
- Any edit to an existing file.
- Multi-file refactors, renames, config tweaks.

## Protocol
1. **Locate** the exact lines (search + range read). Never edit from memory of a file older than 10 turns.
2. **Plan the delta** in one sentence per file: what changes, why.
3. **Emit the smallest edit** the tool supports: search/replace block, `apply_patch` hunk, or unified diff with 3 lines of context.
4. **Verify** with the cheapest check: type-check one file, run one test, or `git diff --stat`.
5. **Report** the diff stat, not the file.

## Do
- Keep unique anchors in search/replace blocks (include a distinctive neighbouring line).
- Batch related hunks for the same file in one edit call.
- For renames use the language server or `rg -l | xargs sed -i` and show the count.

## Don't
- Don't paste the whole file back "for clarity".
- Don't reformat untouched code (it bloats the diff and the review).
- Don't echo the new code in chat after writing it; link the file and line.

## Templates
~~~diff
--- a/src/services/cart.ts
+++ b/src/services/cart.ts
@@ -41,3 +41,4 @@ export function applyCoupon(cart: Cart, code: string) {
   const coupon = findCoupon(code);
+  if (!coupon || coupon.expiresAt < Date.now()) throw new CouponError("expired");
   return { ...cart, discount: coupon.percent };
~~~
~~~text
DONE: cart.ts +1 -0 | test: tests/cart.test.ts::expired coupon PASS
~~~
