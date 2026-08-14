# Scoped Instructions Guide

This folder contains file-scoped Copilot instruction files used by this API testing framework.

## How It Works

- Each file uses `applyTo` to auto-attach guidance when matching files are created or edited.
- Keep rules focused: one concern area per instruction file.
- If behavior changes, update the existing instruction file instead of creating overlapping rules.

## Active Instruction Files

### `api-tests.instructions.md`

- `applyTo`: `tests/**/*.spec.ts`
- Purpose: enforce non-duplication, deterministic lifecycle, and contract-first test assertions.
- Key expectations: reuse fixtures/helpers, one primary behavior per test, cleanup in `finally`, and schema checks when available.

### `api-utils.instructions.md`

- `applyTo`: `utils/**/*.ts`
- Purpose: preserve utility API stability and high-signal diagnostics.
- Key expectations: backward compatibility by default, keep logger integration intact, avoid broad refactors.

### `api-schemas.instructions.md`

- `applyTo`: `response-schemas/**/*.json`
- Purpose: keep schema naming/coverage consistent and prevent duplicate contracts.
- Key expectations: do not create near-copy schemas, keep status-specific error contracts, and align schema updates with tests.

### `typescript.instructions.md`

- `applyTo`: `**/*.ts`
- Purpose: keep TypeScript strictness and safe patterns consistent across tests, helpers, and utilities.
- Key expectations: no broad `any`, safe narrowing for `unknown`, deterministic async patterns, and lint/compile validation.

### `secrets.instructions.md`

- `applyTo`: `.env files, core TS files, and workflows`
- Purpose: prevent secret leakage in code, logs, and CI workflows.
- Key expectations: use env variables, never hardcode credentials, and never expose secrets in logs or commands.

### `workflows.instructions.md`

- `applyTo`: `.github/workflows/**/*.yml` and `.yaml`
- Purpose: keep CI workflows secure and aligned to this repo conventions.
- Key expectations: use Node `24.19.0`, keep steps deterministic, and route secrets through `${{ secrets.* }}`.

### `markdown.instructions.md`

- `applyTo`: `**/*.md`
- Purpose: keep docs readable and compatible with markdown linting.
- Key expectations: concise structure, repo-accurate commands, and markdownlint compliance.

## Maintenance Checklist

1. Confirm no rule overlap across instruction files.
2. Keep wording action-oriented and concise.
3. Ensure `applyTo` patterns are specific enough to avoid unnecessary context loading.
4. Update this README whenever a new scoped instruction file is added.
