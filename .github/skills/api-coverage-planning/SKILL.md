---
name: api-coverage-planning
description: 'Plan API endpoint coverage with a compact matrix across method, status, auth, schema, and cleanup dimensions. Use when deciding what tests to add next without duplicating existing cases.'
argument-hint: 'Endpoint group to map in the coverage matrix'
---

# API Coverage Planning Matrix

## Goal

Plan complete and non-duplicate API coverage using a lightweight matrix before writing tests.

## Use When

- Starting coverage for a new endpoint family.
- Finding gaps in an existing test suite.
- Prioritizing which tests to automate next.

## Matrix Dimensions

- Method: `GET`, `POST`, `PUT`, `DELETE`.
- Status classes: `2xx` success, `4xx` client errors, and key auth/validation codes.
- Auth state: authenticated vs unauthenticated.
- Contract: schema assertion present or missing.
- Lifecycle: resource cleanup required or not.

## Procedure

1. Enumerate endpoint behaviors (not just endpoints).
2. Search `tests/` for existing coverage per behavior.
3. Fill matrix rows only for uncovered behaviors.
4. Mark each row as `extend existing test` or `new test required`.
5. Add tests in priority order: high-risk auth/validation flows first.

## Anti-Duplication Rules

- Never add a row that has identical endpoint, input condition, and expected contract already covered.
- Prefer extending existing specs when only assertions are missing.
- Create a new test only when behavior is distinct.

## Row Template

Use this template per behavior:

`METHOD | endpoint | precondition/auth | expected status | schema | cleanup | location`

Example:

`POST | /articles | valid auth + valid body | 201 | articles/POST_articles | delete article | tests/schemaTest.spec.ts`

## Done Criteria

- Every critical behavior has one clear owner test.
- No near-duplicate cases remain in the matrix.
- Missing rows map directly to actionable test tasks.
