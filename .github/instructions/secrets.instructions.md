---
description: 'Use when handling credentials, tokens, environment variables, or .env files. Enforces no-leak and no-commit rules for this API testing project.'
applyTo: '**/*.env*, api-test.config.ts, helpers/**/*.ts, tests/**/*.ts, utils/**/*.ts, .github/workflows/**/*.yml, .github/workflows/**/*.yaml'
---

# Secrets Instructions

- Never hardcode credentials, tokens, or API secrets in source, tests, docs, or workflows.
- Store local secrets in `.env`; commit only `.env.example` with placeholder values.
- Read runtime credentials through environment variables (already supported by `api-test.config.ts`).
- Never print secret values in logs, assertions, or error messages.
- In workflows, pass secrets via `${{ secrets.NAME }}` through `env:` and keep scripts free of inlined secret values.
- If a secret is accidentally exposed, rotate it and remove it from history before sharing the repository.
