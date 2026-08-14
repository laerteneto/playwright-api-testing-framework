---
name: api-test-case-design
description: 'Design or add API tests with clear behavior boundaries, no duplication, and DRY structure. Use when creating new endpoint tests, expanding coverage, or reviewing whether a test already exists.'
argument-hint: 'Endpoint, method, and behavior to validate'
---

# API Test Case Design

## Goal

Design test cases that maximize behavior coverage while preventing duplicate scenarios and repeated setup code.

## Use When

- Adding a new endpoint test.
- Expanding behavior coverage for an existing endpoint.
- Reviewing whether a new test is distinct enough to justify creation.

## Procedure

1. Search existing tests by endpoint and action in `tests/`.
2. Identify overlap with current assertions and flows.
3. If overlap exists, extend an existing test file with missing assertions.
4. Add a new test only when behavior is genuinely distinct.
5. Use a descriptive title that states the unique behavior under test.

## Distinctness Rules

- Distinct input with distinct expected behavior qualifies as a new test.
- Same input and same expected result does not qualify.
- Same endpoint but different error contract or authorization rule qualifies.

## DRY Rules

- Reuse reusable wrappers and setup helpers before adding inline setup blocks.
- Consolidate repeated endpoint setup into helper functions within the spec when reuse appears 2+ times.
- Prefer shared fixtures/utilities over creating new utility layers.

## Output Standard

For each added test, ensure:

- Unique behavior statement in the title.
- No duplicated setup path if helper extraction is possible.
- Explicit cleanup for created resources.
