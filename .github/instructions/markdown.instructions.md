---
description: 'Use when creating or editing Markdown documentation in this repository. Keeps docs concise, consistent, and compatible with markdownlint/prettier checks.'
applyTo: '**/*.md'
---

# Markdown Instructions

- Keep language concise and action-oriented; avoid long narrative sections when a short checklist is enough.
- Prefer headings plus flat bullet lists for readability.
- Keep command examples runnable in this repo (use `pnpm` scripts from `package.json`).
- When documenting paths, use repository-relative paths.
- Keep tables only for compact data; use lists when cells become sentence-length.
- Before finishing doc edits, ensure `pnpm lint:markdown` passes.
- Do not document removed tooling or stale flows.
