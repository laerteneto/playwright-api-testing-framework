---
description: 'Use when creating or editing TypeScript files. Enforces strict typing, safe error handling, and patterns used in this Playwright API testing framework.'
applyTo: '**/*.ts'
---

# TypeScript Instructions

- Keep strict types: avoid `any`; prefer `unknown` plus narrowing.
- Add explicit types for exported functions and shared test helpers.
- Reuse existing interfaces/types before creating new near-duplicate models.
- Prefer safe guards over broad casts; use `as` only when unavoidable and localized.
- In `catch`, handle `unknown` safely and avoid swallowing errors silently.
- Keep async deterministic: await promises and avoid fire-and-forget flows in tests/utilities.
- Preserve existing utility APIs unless a breaking change is explicitly requested.
- Validate updates with `pnpm compile` and `pnpm lint`.
