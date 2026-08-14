---
name: pr-create
description: 'Use when the user wants to create a GitHub Pull Request from the current branch via the gh CLI. Generates the title and description using the pr-title prompt, confirms with the user, then runs gh pr create automatically.'
argument-hint: 'Optional: --draft to open as draft; --base <branch> to target a non-develop base; --reviewer <handle> to request a reviewer; --label <label>'
---

# PR Create

Generates a Conventional Commits PR title + markdown description (via the `pr-title` prompt rules) and creates the PR using the `gh` CLI — no manual copy-paste required.

## Prerequisites

Before starting, verify:

1. The `gh` CLI is installed: run `gh --version`. If it fails, tell the user to install it via `brew install gh` (macOS) or the [official docs](https://cli.github.com/).
2. The user is authenticated: run `gh auth status`. If not, tell the user to run `gh auth login` and stop until they confirm.
3. There are no uncommitted changes that should be part of this PR (`git status`).

## Procedure

### Step 1 — Collect options

Before generating anything, identify from the user's invocation (or ask once if missing):

| Option       | Default   | Notes                             |
| ------------ | --------- | --------------------------------- |
| `--draft`    | false     | Open PR as draft?                 |
| `--base`     | `develop` | Target base branch                |
| `--reviewer` | none      | GitHub handle(s), comma-separated |
| `--label`    | none      | Label name(s), comma-separated    |

Only ask if the user did not already specify. Do not ask twice.

### Step 2 — Generate title and description

Follow **all steps** from [`pr-title.prompt.md`](../../prompts/pr-title.prompt.md) exactly:

1. Read the git diff against the base branch (`git diff <base>...HEAD`) to understand the scope of changes.
2. Group changes by concern.
3. Produce a Conventional Commits title and a full markdown description using the exact sections defined in `pr-title.prompt.md` (`## What`, `## Why`, `## How`, `## Verification`, `## Related`).

### Step 3 — Show draft and confirm

Display the generated content clearly:

```
### Title
<generated title>

### Description
<generated markdown description>

### Options
Base: <base>  |  Draft: <yes/no>  |  Reviewers: <none or handles>  |  Labels: <none or labels>
```

Then ask: **"Shall I create this PR? (yes / edit / cancel)"**

- **yes** — proceed to Step 4.
- **edit** — ask what to change, apply the edit, redisplay, and ask again.
- **cancel** — stop without creating anything.

### Step 4 — Create the PR

Build the `gh pr create` command from the confirmed options:

```bash
gh pr create \
  --title "<title>" \
  --body "<description>" \
  --base <base> \
  [--draft] \
  [--reviewer <handle1>,<handle2>] \
  [--label <label1>,<label2>]
```

Run it and capture the output.

### Step 5 — Report result

On success, output:

```
PR created: <URL returned by gh pr create>
```

On failure, show the full error from `gh` and suggest the most likely fix (e.g., no push access, branch not pushed, already has an open PR).

## Rules

- **Never create the PR without explicit user confirmation** (Step 3). Operational safety.
- **PR title must not exceed 100 characters** — if the generated title is longer, shorten it before proceeding.
- **Do not duplicate the title/description logic** from `pr-title.prompt.md` — delegate to it entirely.
- If the branch has not been pushed yet, run `git push -u origin HEAD` first (after telling the user), then proceed.
- All text passed to `--title` and `--body` must be shell-safe (properly quoted).
