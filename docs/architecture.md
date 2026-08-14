# Architecture

This project is a Playwright API testing framework with strong schema validation and diagnostic logging.

## Main Building Blocks

- `utils/fixtures.ts`
- `utils/request-handler.ts`
- `utils/custom-expect.ts`
- `utils/schema-validator.ts`
- `utils/logger.ts`
- `api-test.config.ts`

## Execution Flow

1. A test imports `test` from `utils/fixtures.ts`.
2. Worker fixture creates an auth token once per worker.
3. The `api` fixture creates a `RequestHandler` bound to base URL, logger, and token.
4. Tests call fluent request methods such as `path().params().body().postRequest(201)`.
5. Assertions run with custom expect matchers.
6. On mismatch, logs are attached to assertion/status errors for fast diagnosis.

## Request Pattern

- Use one request builder per action.
- Chain `path`, `params`, `headers`, `body`, and then execute a request method.
- Supported methods: `getRequest`, `postRequest`, `putRequest`, `deleteRequest`.
- Each request validates expected status and throws with recent API activity on mismatch.

## Schema Validation Pattern

- Response schemas are stored in `response-schemas/<group>/<METHOD>_<name>_schema.json`.
- Tests should call `shouldMatchSchema(<group>, <METHOD>_<name>)` when schema exists.
- Keep one schema per behavior and status contract.

## Logging Pattern

- Logger captures recent request and response events.
- Custom matchers include recent API logs in failure messages.
- Keep logger integration intact when editing utilities.
