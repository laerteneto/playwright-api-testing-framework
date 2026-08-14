---
name: api-suite-maintenance
description: 'Maintain API test suite quality over time. Use for deduplication, refactoring repeated flows, improving readability, and preventing regressions in framework conventions.'
argument-hint: 'Area to refactor or maintain in the suite'
---

# API Suite Maintenance

## Goal

Keep the API suite clean, maintainable, and scalable as coverage grows.

## Use When

- Similar tests exist for the same endpoint behavior.
- Setup/cleanup logic is duplicated.
- Test naming or structure is drifting from conventions.
- A small refactor is needed to improve reuse and clarity.

## Maintenance Checklist

1. Detect duplicate coverage by endpoint + status + assertion intent.
2. Merge or consolidate overlapping tests.
3. Extract repeated setup/teardown into local reusable wrappers.
4. Preserve test intent clarity after refactor.
5. Re-run affected tests to ensure no behavioral regression.

## Guardrails

- Do not perform broad rewrites when a targeted cleanup is enough.
- Keep public utility behavior backward-compatible unless explicitly changing it.
- Prefer incremental refactors tied to real duplication.

## Quality Criteria

- Each test has one primary behavior.
- No near-identical tests for the same behavior.
- Repeated lifecycle logic is centralized and readable.
- Contracts and diagnostics remain intact after refactor.
