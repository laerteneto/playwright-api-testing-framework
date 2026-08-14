---
name: api-observability-debugging
description: 'Debug API test failures with high-signal diagnostics. Use when tests fail intermittently, status mismatches occur, assertions are unclear, or request/response context is needed.'
argument-hint: 'Failing test name and observed failure'
---

# API Observability and Debugging

## Goal

Make failures easy to triage by preserving complete request/response context and focusing on actionable assertions.

## Use When

- Status code mismatches occur.
- Assertions fail without enough context.
- Flaky behavior appears in API tests.

## Procedure

1. Reproduce the failure with minimal scope (single test/spec).
2. Read recent API activity from logger-backed assertion output.
3. Confirm request URL, method, headers, and payload match intent.
4. Confirm expected status and schema align with actual API behavior.
5. Fix test logic first; only change shared utilities when root cause is framework-level.

## Best Practices

- Keep using `utils/fixtures.ts` and `RequestHandler` to retain standardized logging.
- Use custom matchers from `utils/custom-expect.ts` to keep diagnostics consistent.
- Avoid replacing logging mechanisms with ad-hoc console output.
- For known API quirks, codify behavior in assertions and document assumptions near the test.

## Flake Reduction

- Eliminate hidden cross-test dependencies.
- Avoid time-sensitive assertions without stable tolerance.
- Ensure cleanup executes even when assertions fail.
