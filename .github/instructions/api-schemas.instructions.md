---
description: 'Use when creating or editing response schema files under response-schemas/**/*.json. Enforces schema naming consistency, non-duplication, and safe contract evolution.'
applyTo: 'response-schemas/**/*.json'
---

# API Schema File Instructions

- Keep schema filenames aligned with endpoint and method pattern already used in this repo (for example GET_tags_schema, POST_articles_schema).
- Do not create duplicate schemas for the same endpoint behavior and status contract.
- If a schema already exists for the same behavior, update that schema instead of adding a near-copy file.
- Keep schemas behavior-specific: one schema should represent one response contract intent.
- Preserve backward compatibility for stable contracts unless API behavior intentionally changed.
- Prefer additive schema updates for new optional fields; avoid breaking required fields without matching test updates.
- For error responses, ensure schema reflects the exact status scenario (401, 403, 404, 422, etc.).
- After schema edits, ensure corresponding tests use shouldMatchSchema with the same folder/file mapping.
- Keep property types strict and avoid overly permissive catch-all structures unless API behavior requires it.
