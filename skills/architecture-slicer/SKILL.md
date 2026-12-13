---
name: architecture-slicer
description: "Explain or change system architecture using interface-level slices (types, signatures, module edges) instead of implementations. Use for design questions, cross-module features, onboarding, or planning large refactors."
category: Core
agents: [claude-code, codex, cursor, windsurf]
version: 1.0.0
license: MIT
author: "@qyyur (https://t.me/qyyur)"
---

# Architecture Slicer

Architecture lives in boundaries: module edges, public signatures, data shapes. Implementations are noise at this altitude.

## When to use
- "How does X work end to end?", "Where should this feature go?"
- Planning a refactor that crosses 3+ modules.
- Writing an ADR or design note.

## Protocol
1. **Pick the slice**: one user flow or one data entity, stated in a sentence.
2. **Collect edges**: imports between top-level modules for the slice only.
3. **Collect contracts**: exported types, interfaces, function signatures, DB tables, HTTP routes, events/messages. Signatures only, no bodies.
4. **Draw a text diagram** (template) with at most 12 nodes.
5. **Drill down** into one implementation only when a contract is ambiguous, then return to the slice.

## Do
- Use outlines: `npx tokenforge inspect src/services/cart.ts` prints line-numbered signatures.
- Read type/declaration files (`*.d.ts`, `.h`, `interfaces/`, OpenAPI) before sources.
- Record decisions in `docs/adr/NNN-title.md` in under 200 words.

## Don't
- Don't load more than one implementation per module.
- Don't produce diagrams with every file; group by module.
- Don't propose a rewrite before listing the contracts it would break.

## Compact commands
~~~bash
rg -n "^import .* from '\.\./" src/services | sed 's/:.*from / -> /' | sort -u   # module edges
rg -n "^export (interface|type|function|class)" src/ --no-heading | head -60
rg -n "router\.(get|post|put|delete)\(" src/routes
~~~

## Diagram template
~~~text
[routes/cart] --applyCoupon(cartId, code)--> [services/cart] --findCoupon(code)--> [db/coupons]
       |                                        \--emit CartUpdated--> [events] --> [email-worker]
Contract risk: Coupon.expiresAt is ms epoch in db, ISO string in API
~~~
