---
description: 'Generate a Conventional Commits-style PR title and a markdown PR description from the current branch changes. Includes the PSP-XXXX branch code automatically.'
argument-hint: 'Optional: paste a specific change summary, otherwise the agent reads git diff'
---

# PR Title Prompt

Generate a PR title and description for the current branch.

## Requirements

**PR Title** — must follow:

```
type(scope): short description
```

- `type`: one of `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`
- `scope`: the area touched (e.g., `tests`, `utils`, `schemas`, `fixtures`, `config`, `ci`, `docs`)
- `description`: concise, imperative, lowercase first word, no period

**Examples of good titles**:

- `feat(tests): add article deletion coverage with invalid auth`
- `fix(utils): handle null responses in request handler gracefully`
- `chore(ci): update Node.js version to 24.19.0`

**PR Description** — markdown, with these sections:

```markdown
## What

<1–3 sentences: what this PR changes>

## Why

<1–3 sentences: the problem it solves or the value it adds. Link the JIRA ticket if relevant.>

## How

<Bullet list of the key changes, in user-impact order, not commit order>

- ...
- ...

## Verification

<How to verify it works — commands to run, links to CI runs, screenshots, etc.>

## Related

<Links to issues, PRs, related work — omit section if none>
```

## Steps

1. Read the git diff against `main` to understand the scope of changes.
2. Group the changes by concern (don't just list files).
3. Produce **both** the title and the markdown description in one response.
4. Keep the description **scope-honest** — if the PR touches things outside its primary purpose, mention them under "How" so reviewers don't get surprised (see PR review feedback patterns).

## Output format

Always output in this exact structure for easy copy-paste:

```
### Title
<the title>

### Description
<the markdown description>
```
