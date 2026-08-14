---
description: 'Generate a Conventional Commits-style commit message from the current staged changes (or unstaged if nothing is staged). Be specific, not vague.'
argument-hint: 'Optional: short summary if you want to override the agent inference'
---

# Commit Message Prompt

Generate a commit message for the current changes.

## Format

```
type(scope): description

<optional body — only if the change is non-trivial>

<optional footer with breaking change notes or issue references>
```

- `type`: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`
- `scope`: area of the codebase touched (e.g., `tests`, `utils`, `schemas`, `fixtures`, `config`, `ci`)
- `description`: imperative, lowercase first word, no period, **specific** — explain WHAT changed
- `body`: 1–3 sentences for non-trivial changes; explain WHY when the diff doesn't make it obvious

## Rules

- **Be specific.** ❌ "fix bug" ❌ "update code" ❌ "improve performance" — these are useless.
- **Imperative mood.** "add", "fix", "remove" — not "added", "fixed", "removed".
- **Subject line under 72 chars.** Body lines under 100 chars.
- **One concern per commit.** If the staged changes touch unrelated concerns, split them — tell me.
- **No PR/task code in the commit subject** (that goes in the PR title). Body or footer can reference issues: `Refs: PSP-819`.

## Examples

✅ Good:

```
fix(utils): handle null responses in request handler gracefully

The RequestHandler was throwing unhandled errors when the API returned null
response bodies. Add null coalescing to prevent crashes and log diagnostic
information for debugging.
```

```
feat(tests): add coverage for article deletion with invalid auth

Add test case validating 401 response when deleting articles without valid
authentication token. Include schema validation for error payload.
```

```
refactor(schemas): consolidate error response schemas

Extract common error response properties into a shared base schema to reduce
duplication across 4xx and 5xx response schemas.
```

❌ Bad:

```
fix bug
update files
WIP
PSP-819 changes
small improvements
```

## Steps

1. Read `git status` and `git diff --staged` (or `git diff` if nothing is staged).
2. Identify the **single primary concern** of the change.
3. If multiple unrelated concerns are mixed, **tell me** and suggest splitting into separate commits.
4. Produce the message. For trivial single-line changes, no body needed. For non-trivial changes, add a body explaining WHY.

## Output format

Output the commit message in a single fenced code block ready to be passed to `git commit -m`:

```
type(scope): description

Body if needed.
```

If splitting is recommended, list the proposed commits as a numbered list instead.
