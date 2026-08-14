---
name: api-contract-validation
description: 'Validate API response contracts with schemas and error payload checks. Use when adding positive/negative API coverage, updating schemas, or enforcing response shape consistency.'
argument-hint: 'Endpoint and contract type to validate'
---

# API Contract Validation

## Goal

Ensure API responses match expected contracts for both success and error paths.

## Use When

- Adding tests for endpoints with existing schema files.
- Adding negative tests (401, 403, 404, 422, etc.).
- Updating contract assertions after API changes.

## Procedure

1. Check whether schema exists in `response-schemas/<domain>/`.
2. Add `expect(response).shouldMatchSchema(dirName, schemaName)` for covered endpoints.
3. For error scenarios, validate both status code and error schema.
4. Keep one primary behavior per test (single contract intent).

## Coverage Guidance

- Success contracts: body shape and critical fields.
- Error contracts: status + standardized error payload.
- Include auth-negative and validation-negative tests where applicable.

## Anti-Duplication

- If a test already validates the same endpoint and same status contract, extend that test/spec instead of duplicating it.
- Add new tests only for missing behavior dimensions (different status, authorization state, or payload rule).

## Done Criteria

- Contract assertions are present for relevant responses.
- Error path contracts are covered for critical negative flows.
- Schema filenames and directories match existing naming conventions.
