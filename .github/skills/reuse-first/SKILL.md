---
name: reuse-first
description: 'Use when the user asks to create a new test file, add a new helper, utility, or fixture, or introduce a new assertion/schema file. Enforces scan-before-write: reuse existing framework patterns, extend partial test cases, or extract duplicated test flows into reusable fixtures before creating anything new. Specific to Playwright API testing framework.'
---

# Reuse Before You Write

When asked to create a new test file, helper, fixture, utility, or assertion, follow this procedure before writing anything. Optimized for the Playwright API testing framework.

## Step 1 — Scan for existing reusable code

Search the codebase for:

- **Test patterns** — Check `tests/*.spec.ts` for similar endpoint tests, assertions, or setup/teardown patterns
- **Fixtures & helpers** — Review `utils/fixtures.ts` for the `test` fixture and auth setup; check `helpers/` for token creation and data builders
- **Request handlers** — Verify `utils/request-handler.ts` covers your HTTP method and parameter pattern
- **Custom assertions** — Look for relevant assertions in `utils/custom-expect.ts` (schema validation, error checks)
- **Response schemas** — Check `response-schemas/` to see if a schema already exists for your endpoint
- **Test data** — Review `test-data/` for reusable data structures and builders

## Step 2 — Decide: reuse, extend, or extract

| Situation                                       | Action                                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| Test for same endpoint + status already exists  | Add assertions to the existing test instead of creating a new test.                     |
| RequestHandler covers the HTTP method/params    | Use it directly; avoid creating a new request builder.                                  |
| Custom assertion for contract validation exists | Extend it or alias it; don't create a duplicate assertion.                              |
| Response schema already exists                  | Reuse the schema file; don't create a duplicate.                                        |
| Test setup/teardown pattern is repeated         | Extract into a reusable fixture or helper in `utils/fixtures.ts` or `helpers/`.         |
| Similar test data builders exist                | Extend or generalize the builder in `test-data/` instead of creating a new one.         |
| Truly new test case with no overlap             | Proceed with creating the test using existing fixtures, RequestHandler, and assertions. |

## Step 3 — Refactor if needed

If the new file would duplicate existing test flow, assertion logic, or data setup:

1. **Extract into shared fixture** — If setup/teardown is repeated, move to `utils/fixtures.ts` or `helpers/`.
2. **Extend RequestHandler** — If a new HTTP request pattern is needed, generalize `utils/request-handler.ts`.
3. **Consolidate schemas** — If multiple endpoints share error response structures, extract common properties into a base schema.
4. **Reuse custom assertions** — Add new assertion logic to `utils/custom-expect.ts` for DRY contract validation.
5. Update all affected files to use the refactored/shared implementation, then create your new test.

## Rules

- **Never copy-paste test logic** between spec files. Extract flows into reusable fixtures first.
- **Always prefer reusing RequestHandler, fixtures, and custom assertions** over creating new ones.
- **Shared test helpers live in `utils/fixtures.ts`** for test setup, or `helpers/` for data builders (e.g., token creation, article builders).
- **Shared response schemas live in `response-schemas/`** with naming: `METHOD_endpoint_schema.json` (e.g., `POST_articles_schema.json`).
- **Custom assertions live in `utils/custom-expect.ts`** — add new assertion methods there, not inline in tests.
- **Document the reuse decision** with a brief comment when the relationship between tests or helpers is non-obvious.
- **Before adding a test**, search `tests/` for the same endpoint + status code combination; if found, extend it instead of creating a new test.
