---
description: 'Use when creating or editing API spec files. Enforces non-duplication, deterministic lifecycle, and contract-first assertions for tests under tests/**/*.spec.ts.'
applyTo: 'tests/**/*.spec.ts'
---

# API Test File Instructions

- Do not create duplicate test cases for the same endpoint behavior.
- Search existing specs first and extend coverage when a matching scenario exists.
- Keep one primary behavior per test and clear Arrange-Act-Assert flow.
- Reuse framework fixtures and helpers (`test` from `utils/fixtures.ts`, fluent `api` handler).
- Use unique test data to avoid collisions (`Date.now()` suffix or equivalent).
- Always cleanup created resources in `finally` where applicable.
- Validate response schemas with `shouldMatchSchema` whenever schema files exist.
- Include both positive and negative coverage for relevant endpoint behavior.
