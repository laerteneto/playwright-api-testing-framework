---
description: 'Use when creating or editing GitHub Actions workflows. Keeps workflows minimal, secure, and aligned with this repository verification pipeline.'
applyTo: '.github/workflows/**/*.yml, .github/workflows/**/*.yaml'
---

# Workflows Instructions

- Use Node `24.19.0` in workflow setup to match the project requirement.
- Prefer `pnpm verify:all` as the primary quality gate when appropriate.
- Keep workflow steps simple and deterministic; extract complex logic to scripts when needed.
- Use `actions/checkout` and `pnpm/action-setup` with explicit versions.
- Never inline secrets in commands; pass them through `env:` from `${{ secrets.* }}`.
- Cache dependencies only when it improves reliability without hiding lockfile drift.
- Keep triggers intentional (`pull_request`, `push`, optional `workflow_dispatch`) and avoid temporary triggers.
