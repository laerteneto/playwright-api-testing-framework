---
name: test-failure-triage
description: 'Use when the user asks why an API test is failing, asks to investigate a flaky test, or pastes a test failure log/stack trace. Walks a deterministic root-cause checklist (status code → schema validation → auth/token → request body → timeout/network → test data lifecycle) and proposes a targeted fix, not a guess.'
argument-hint: 'Paste the failure (test name, error message, optionally the stack trace, actual vs. expected response)'
---

# API Test Failure Triage

Acts as an expert test engineer diagnosing an API test failure in the Playwright testing framework. Avoids guessing — walks the same checklist every time, in order, and stops at the first confirmed root cause.

## When to use

- A reviewer or CI reports a failing API test
- A test is flaky (passes locally, fails in CI; or fails intermittently)
- The user pastes a stack trace, Playwright report link, or actual vs. expected API response
- The user asks "why is this API test failing?" or "what's wrong with this test?"

## Inputs you need

If the user hasn't provided them, ask for:

- **Failure message** (the actual error, assertion failure, or HTTP response status)
- **Test name** (e.g., `test("should return 200 for GET articles")`)
- **Where it ran** (local, GitHub Actions CI, smoke vs. full suite)
- **Reproducibility** (always / intermittent / only-CI / only-local)
- **HTTP status received** (if applicable)
- **Expected vs. actual response** (if available in logs)

Do **not** start guessing fixes without these. Ask once, concisely.

## Procedure — walk in order, stop at first confirmed cause

### Step 1 — Read the actual artifact, don't reason from memory

| Artifact               | Where                                               | What to look for                                             |
| ---------------------- | --------------------------------------------------- | ------------------------------------------------------------ |
| Playwright test output | terminal / CI logs                                  | HTTP status, response body, assertion line, stack trace      |
| HTML report            | [`playwright-report/`](../../../playwright-report/) | Step-by-step request/response details, status code           |
| Logger output          | test output or log attachment                       | Full request (method, URL, headers, body), full response     |
| Response schema file   | [`response-schemas/`](../../../response-schemas/)   | Expected response structure (check if it matches actual)     |
| Test file              | [`tests/`](../../../tests/)                         | Assertion logic, fixture setup, auth token handling, cleanup |

Read the **HTTP status and response body first** — most API test failures are status mismatches or schema violations.

### Step 2 — Classify the failure

Match the error to one of these buckets. Each bucket has a different fix path — don't cross paths.

| Symptom                                                 | Bucket                   |
| ------------------------------------------------------- | ------------------------ |
| 200 expected, got 400/404/500 (HTTP status mismatch)    | **Status code**          |
| `.shouldMatchSchema()` fails / validation error         | **Schema validation**    |
| 401/403 / `Invalid token` / `Unauthorized`              | **Auth / token**         |
| `Expected X received Y` (assertion on response body)    | **Response assertion**   |
| `Expected request to POST /articles, got different URL` | **Request construction** |
| `Timeout waiting for response` / `Network error`        | **Timeout / network**    |
| Resource not created / cleanup failed                   | **Test data lifecycle**  |
| Test passes locally but fails in CI                     | **Environment**          |
| Stack ends in our code (not Playwright)                 | **Bug in code**          |

### Step 3 — Investigate the bucket

#### Status code

1. Check the actual HTTP status returned vs. expected. Look in test output or logger.
2. Common causes:
   - Request body is malformed (missing required fields, wrong types)
   - URL is wrong (check `RequestHandler.path()` construction)
   - Auth token is missing or invalid (see **Auth / token** bucket)
   - Server-side validation failed (check response body for error details)
3. **Fix**: Update the test's expected status OR fix the request payload / URL if wrong.
4. If 5xx error: check if the test API is actually running and reachable. If yes, it's a server bug, not a test bug.

#### Schema validation

1. Open the relevant schema file in [`response-schemas/`](../../../response-schemas/) (e.g., `GET_articles_schema.json`).
2. Compare it to the actual response body returned by the API.
3. Check for:
   - Missing required properties (schema says field is required, response omits it)
   - Type mismatch (schema expects string, response is number)
   - Extra properties (if schema has `additionalProperties: false`)
4. **Fix**: Either update the schema to match the actual API response (safe contract evolution) OR the API returned a wrong response (regression).
5. Consult [api-contract-validation](../api-contract-validation/SKILL.md) SKILL for schema update rules.

#### Response assertion

1. Check the actual value the test received vs. the assertion. Look at logger or test output.
2. Decide: is the **test wrong** (outdated expectation) or the **API wrong** (regression)?
3. **Forbidden fix**: loosening the assertion (e.g., `.toContain()` instead of `.toBe()`). This hides real bugs.
4. If API changed intentionally → update the test assertion. If API regressed → file the bug; do not relax the assertion.
5. Add `.toMatchObject()` or `.shouldMatchSchema()` instead of brittle equality checks when appropriate.

#### Auth / token

1. Check if the test is sending an auth token (Bearer header, token in request body, etc.).
2. Common causes:
   - Token not set (check `test` fixture setup via `utils/fixtures.ts`)
   - Token is expired or invalid
   - Wrong token type for the endpoint (e.g., sending guest token when auth required)
   - Token not included in request headers (check `RequestHandler` adds it)
3. **Fix**: Verify `createToken()` helper is called in test setup, token is passed to `RequestHandler`, and request includes `Authorization` header.
4. **Never log tokens** in test output, logs, or commit messages.

#### Request construction

1. Check the actual request being sent (URL, method, body, headers) via logger output or request debugging.
2. Common causes:
   - Wrong HTTP method (POST vs. PATCH vs. DELETE)
   - URL parameter missing or malformed (check `RequestHandler.path()` with `.params()`)
   - Request body malformed or missing required fields
   - Header missing (e.g., `Content-Type: application/json`)
3. **Fix**: Verify `RequestHandler` fluent API usage is correct: `.path()` → `.params()` → `.body()` → request method → `.send()`.

#### Timeout / network

1. Check if test timed out waiting for a response (look for `Timeout waiting for response` or similar).
2. Common causes:
   - API server is down or unreachable
   - Network connectivity issue (CI environment, firewall)
   - Request is hanging (infinite loop, blocking operation in server)
3. **Fix**: Verify the API server is running and reachable. If local, restart it. If CI, check network access. If persistent, it's an infrastructure issue, not a test bug.

#### Test data lifecycle

1. Check test setup and cleanup (review the test file for fixture setup, `finally` blocks, resource creation/deletion).
2. Common causes:
   - Resource not created (setup step failed silently)
   - Resource created but not cleaned up properly (affects next test)
   - Test data collision (two tests using same article ID, duplicate cleanup)
   - Missing `await` in cleanup (resource deleted asynchronously while test continues)
3. **Fix**: Follow [api-data-lifecycle](../api-data-lifecycle/SKILL.md) SKILL rules: create → use → delete in `finally` block, use unique test data (`Date.now()` suffix).
4. Verify resource exists before using it in assertions.

#### Environment

1. Compare configurations between local and CI: API base URL, port, API server version.
2. Check if test only fails in CI (intermittent network, different server state, different auth context).
3. **Fix**: If only fails in CI, verify the API server is running in CI. If only fails locally, restart the API server or check local network.
4. Consult [api-observability-debugging](../api-observability-debugging/SKILL.md) SKILL for diagnostic logging.

#### Bug in code

1. Open the file at the top frame of our stack.
2. Apply the **Fix-It-Everywhere Rule** from [copilot-instructions.md](../../copilot-instructions.md): once the root cause is identified, search the codebase for the same pattern and fix every occurrence.

### Step 4 — Reproduce locally before "fixing"

Before changing any code, run the smallest reproduction:

```bash
pnpm exec playwright test --grep "<test-name>" --workers=1
```

If you can't reproduce locally but it fails in CI, the issue is likely environmental (server state, network, configuration) — go back to that bucket.

If you can reproduce, proceed to Step 5. If not, check:

- Is the API server running? (`curl http://localhost:PORT/healthcheck`)
- Are auth tokens set up correctly?
- Did a previous test fail to clean up and block this test?

### Step 5 — Apply the fix

- Fix at the root cause, not the symptom.
- Touch only what the diagnosis requires.
- If the fix is in a test: follow [api-tests.instructions.md](../../instructions/api-tests.instructions.md) (use fixtures, RequestHandler fluent API, schema validation, cleanup in finally).
- If the fix is in a utility: follow [api-utils.instructions.md](../../instructions/api-utils.instructions.md) (preserve logging, backward compatibility, DRY).
- If the fix is in a schema: follow [api-schemas.instructions.md](../../instructions/api-schemas.instructions.md) (naming, safe evolution).
- Run tests locally first: `pnpm exec playwright test --grep "<test>" --workers=1`

### Step 6 — Report

Tell the user, in this order:

1. **Root cause** (one sentence, specific — not "test failed").
2. **Evidence** (which log line / status code / assertion confirmed it).
3. **Fix applied** (file + line + summary).
4. **Other tests affected** — search for same pattern; fix all or document why not applicable.
5. **How to verify** (the exact command to re-run).

## Rules

- **Never log tokens or auth headers** in test output, logs, or commit messages.
- **Never weaken an assertion** to make a test pass. Replace it with the correct assertion.
- **Never add arbitrary timeouts** as a fix. Find the real wait condition or network issue.
- **Never ignore schema mismatches.** Update the schema or the API response intentionally, not by accident.
- **Fix at the root cause, not the symptom.** If two tests fail the same way, there's one root cause — find and fix it.

## Anti-patterns

- ❌ "Loosened `.toBe()` to `.toContain()`" → hides the bug
- ❌ "Added 5s timeout to wait for response" → wrong fix; API is down or overloaded
- ❌ "Updated the expected status from 200 to 400" → why did the request suddenly change? Fix the request, not the test.
- ❌ "It works locally, must be a CI issue" → not a root cause; check setup, auth, environment variables
- ❌ "Skipped the test until the API is fixed" → file a bug; don't skip without tracking it
