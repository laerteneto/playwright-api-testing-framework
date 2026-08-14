---
name: api-data-lifecycle
description: 'Manage API test data setup and teardown safely. Use when creating resources in tests, preventing leaks, ensuring deterministic cleanup, and enforcing isolation between tests.'
argument-hint: 'Resource type and lifecycle steps to automate'
---

# API Data Lifecycle

## Goal

Keep tests isolated, deterministic, and leak-free by controlling resource lifecycle from creation to cleanup.

## Use When

- A test creates or mutates API resources.
- Failures are leaving residual data.
- Setup or cleanup is repeated across tests.

## Lifecycle Pattern

1. Arrange: create resource with unique data.
2. Act: run behavior under test.
3. Assert: verify response and side effects.
4. Cleanup: delete created resources in `finally`.

## Required Practices

- Always track created IDs/slugs in local variables.
- Always run cleanup in `finally` when applicable.
- Keep cleanup defensive (resource may already be deleted by the tested action).
- Never depend on test execution order.
- Avoid shared mutable state between tests.

## Idempotency Notes

- Use unique values (`Date.now()` suffix) for create operations.
- Prefer wrappers like `withArticle(...)` and `withArticleAndComment(...)` to reduce repeated lifecycle logic.
- If a delete endpoint returns non-empty response body, still validate status and contract as expected by API behavior.

## Done Criteria

- No orphan resources after failures.
- Re-running the same test produces consistent results.
- Setup and teardown code is concise and reusable.
