# Project Guidelines

## Scope

These instructions apply to API test automation tasks in this repository.

## Scoped Instructions

See [.github/instructions/README.md](instructions/README.md) for file-pattern-based guidance and trigger behavior.

## Core Rules

- Do not repeat yourself. Reuse existing helpers, fixtures, and utility methods before creating new ones.
- Do not create duplicate test cases. If an endpoint/behavior is already covered, extend or improve the existing test instead of adding a near-copy.
- Keep tests deterministic. Avoid hidden dependencies on execution order or mutable global state.
- Prefer small, focused test flows with clear Arrange-Act-Assert structure.

## Framework-Specific Conventions

- Use `test` from `utils/fixtures.ts` to get the configured `api` request handler and shared auth setup.
- Use the fluent `RequestHandler` pattern (`path`, `params`, `body`, request method) instead of direct raw API calls in tests.
- Validate response contracts with `expect(...).shouldMatchSchema(...)` when schema files exist.
- Reuse assertion helpers from `utils/custom-expect.ts` for consistent diagnostics.
- Preserve API logging context on failures; avoid replacing existing logger integration.

## Test Design Rules

- One test should validate one primary behavior.
- Add positive and negative coverage for each endpoint behavior when relevant.
- Prefer composable reusable wrappers (for example, create-resource and cleanup wrappers) over repeated setup code.
- Always include teardown for created resources (`article`, `comment`, `favorite`) in `finally` blocks when applicable.
- Use unique test data (for example `Date.now()` suffix) to avoid collisions.

## Anti-Duplication Checklist (Run Before Adding a Test)

1. Search `tests/` for the same endpoint and assertion intent.
2. If a similar case exists, add missing assertions there instead of creating a new test.
3. If adding a new test is necessary, document the distinct behavior being validated in the test title.

## Routing To Skills

Use these skills for specialized tasks:

- [api-test-case-design](skills/api-test-case-design/SKILL.md) for planning/adding tests without overlap.
- [api-coverage-planning](skills/api-coverage-planning/SKILL.md) for endpoint coverage matrix planning (method/status/auth/schema/cleanup).
- [api-data-lifecycle](skills/api-data-lifecycle/SKILL.md) for setup/teardown, isolation, and idempotency.
- [api-contract-validation](skills/api-contract-validation/SKILL.md) for schema and error contract coverage.
- [api-observability-debugging](skills/api-observability-debugging/SKILL.md) for failures, logs, and actionable diagnostics.
- [api-suite-maintenance](skills/api-suite-maintenance/SKILL.md) for refactors, deduplication, and suite health.

## Change Safety

- Avoid broad refactors while adding a single endpoint test unless needed for reuse.
- Keep naming consistent with existing files and endpoint conventions.
- Keep backward compatibility in custom utilities unless explicitly requested.
