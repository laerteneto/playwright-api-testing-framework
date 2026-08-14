---
name: conventional-commit-checks
description: 'Verify and fix commit messages on the current branch to follow Conventional Commits format for the Playwright API testing framework. Lists every commit on the branch vs a base, classifies each as conforming or non-conforming, proposes corrected messages, then rewrites history after explicit user confirmation.'
argument-hint: 'Optional: --base <branch> to compare against a branch other than main (default: main)'
---

# Conventional Commits Verifier for API Tests

Audits every commit on the current branch against the Conventional Commits specification and rewrites
non-conforming messages — only after explicit user confirmation. Designed for the Playwright API testing framework.

## Conventional Commits Format

Valid subject line:

```
type(scope): description
```

- `type` — one of: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`
- `scope` — optional but encouraged; the area touched (e.g., `tests`, `utils`, `schemas`, `fixtures`, `config`, `ci`, `docs`)
- `description` — imperative mood, lowercase first word, no trailing period, total subject ≤ 72 chars

A subject is **conforming** when it matches:

```
^(feat|fix|docs|style|refactor|test|chore|perf|build|ci)(\(.+\))?!?: .+
```

`BREAKING CHANGE:` footers are valid Conventional Commits syntax and must be **preserved verbatim**.

## Prerequisites

Before starting, check:

1. **Working tree is clean** — run `git status`. If uncommitted changes exist, warn the user to commit
   or stash them before proceeding.
2. **Not on a protected branch** — if `HEAD` is `main` or `develop`, refuse and tell the user to work
   on a feature branch.
3. **Base branch** — default is `main`. Accept `--base <branch>` from the user to override.

## Procedure

### Step 1 — Collect commits

```bash
git log --pretty=format:"%H|%s" <base>...HEAD
```

Parse each line as `<full-hash>|<subject>`. If the range is empty (no commits ahead of base), report
"No commits to verify" and stop.

### Step 2 — Classify each commit

For every commit, test the subject against the conformance regex above.

**Non-conforming commits** need a proposed fix. For each:

1. Run `git show --stat <hash>` to see which files were touched.
2. Run `git show -s --format="%B" <hash>` to read the full message (subject + body).
3. Infer the best `type` from the message meaning.
4. Infer a `scope` from the most prominent file path changed.
5. Rewrite the `description` in imperative lowercase under 72 chars total subject.
6. **Preserve the body** (everything after the subject line) verbatim — only rewrite the subject.

### Step 3 — Display the audit report

<!-- prettier-ignore -->
| Status | Short Hash | Current Subject | Proposed Subject |
| ------ | ---------- | --------------- | ---------------- |
| ✅ | `abc1234` | `feat(tests): add article deletion coverage` | — no change |
| ❌ | `def5678` | `WIP cleanup` | `chore(utils): remove unused request handlers` |

For each ❌ commit whose body would also change, show the full before/after block.

If **every commit conforms**, report that and stop — no rebase needed.

### Step 4 — Confirm before rewriting

> ⚠️ This rewrites git history. It is only safe when the branch has not been merged.

Ask: **"Shall I rewrite the non-conforming commit messages? (yes / edit / cancel)"**

- **yes** — proceed to Step 5.
- **edit** — let the user adjust any proposed message; redisplay the table; ask again.
- **cancel** — stop and list the commits that still need manual attention.

### Step 5 — Rewrite history

Use a single fully automated interactive rebase. Build three temporary shell scripts:

**a) Sequence editor** — marks only the target commits as `reword`:

```bash
cat > /tmp/cc-seq-editor.sh << 'EOF'
#!/bin/sh
# One sed per non-conforming hash (short 7-char hash, as git rebase -i shows it)
sed -i 's/^pick def5678 /reword def5678 /' "$1"
EOF
chmod +x /tmp/cc-seq-editor.sh
```

**b) Message mapping file** — maps the current (bad) subject to the corrected subject:

```bash
cat > /tmp/cc-msg-map.txt << 'EOF'
WIP cleanup|||chore(utils): remove unused request handlers
EOF
```

**c) Commit message editor** — matches by current subject, writes the corrected message:

```bash
cat > /tmp/cc-msg-editor.sh << 'EOF'
#!/bin/sh
# Read the current subject from the editor file (first non-comment, non-empty line)
CURRENT=$(grep -v '^#' "$1" | grep -v '^[[:space:]]*$' | head -1)
# Look up the replacement
NEW=$(grep -F "${CURRENT}|||" /tmp/cc-msg-map.txt | sed 's/.*|||//')
if [ -n "$NEW" ]; then
  # Preserve body: everything after the first line
  BODY=$(tail -n +2 "$1")
  printf '%s\n' "$NEW" > "$1"
  if [ -n "$BODY" ]; then
    printf '%s\n' "$BODY" >> "$1"
  fi
fi
EOF
chmod +x /tmp/cc-msg-editor.sh
```

**d) Run the rebase**:

```bash
GIT_SEQUENCE_EDITOR=/tmp/cc-seq-editor.sh \
GIT_EDITOR=/tmp/cc-msg-editor.sh \
git rebase -i <base>
```

> If the rebase exits with a conflict, stop. Tell the user to resolve conflicts, run
> `git rebase --continue`, then re-invoke the skill to verify.

**Cleanup** after a successful rebase:

```bash
rm -f /tmp/cc-seq-editor.sh /tmp/cc-msg-editor.sh /tmp/cc-msg-map.txt
```

### Step 6 — Verify and report

Re-run Step 1–2 against the same base. Confirm every subject now conforms and display the final state.

If the branch had already been pushed to a remote, warn:

> Your local history now differs from the remote. Review the rewritten commits, then force-push when ready:
>
> ```bash
> git log --oneline
> git push --force-with-lease
> ```

Do **not** force-push automatically.

## Rules

- **Never rewrite without explicit confirmation** (Step 4). This is a destructive action.
- **Never touch conforming commits** — only rewrite commits marked ❌.
- **Preserve commit bodies and footers** — only the subject line changes unless the body is also wrong.
- **Preserve `BREAKING CHANGE:` footers** verbatim.
- **Refuse on `main` / `develop`** — history rewrite on a shared base branch is unsafe.
- **No guessing** — if the intent of a commit is unclear from its message + diff, ask the user before
  proposing a replacement.
