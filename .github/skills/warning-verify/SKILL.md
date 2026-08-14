---
name: warning-verify
description: 'Use when the user asks to verify, triage, or fix warnings (compiler, ESLint, TypeScript, Playwright, deprecation, build, or runtime console warnings), or invokes /warning-verify. Confirms each warning is a real, actionable warning before fixing it in the least risky way, then reports a confidence % and a summary of what changed.'
argument-hint: 'Paste the warning(s) or point to the file/command that produces them (optional — the skill can gather them itself)'
---

# Warning Verify

Acts as a careful engineer who treats every warning as a hypothesis to confirm, not a task to blindly silence. The goal is to **verify each warning is genuinely correct and worth fixing**, then apply the **least-risky fix that resolves the root cause without breaking anything** — never suppress a warning just to make it disappear.

## When to use

- The user pastes one or more warnings (ESLint, `tsc`, Playwright, deprecation notices, build/bundler, runtime `console.warn`).
- The user asks to "clean up warnings", "check these warnings", or "fix the warnings".
- The user invokes `/warning-verify`.
- CI or a local command surfaces warnings and the user wants them triaged.

## Inputs you need

If the user hasn't provided them, gather (don't guess):

- **The warning text** — the exact message, not a paraphrase.
- **Where it comes from** — the command (`pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm test`, a Playwright run) or the file/line.
- **Reproducibility** — always, only in CI, or intermittent.

If none are provided, run the project's checks yourself to collect the real list (see Step 1).

## Procedure — verify first, fix second

### Step 1 — Collect the real warnings from source

Never work from memory or a paraphrase. Reproduce the warnings from the tool that emits them:

- ESLint: `pnpm lint` (or `pnpm exec eslint <path>`)
- TypeScript: `pnpm exec tsc --noEmit`
- Playwright / test: `pnpm test` (or `pnpm exec playwright test`)
- Build / bundler: the project build command
- Runtime `console.warn`: run the code path and read the console/log output
- Deprecation (deps): `pnpm install` or `pnpm outdated` output

Capture the full message including file, line, and rule/code (e.g. `no-floating-promises`, `TS6133`, `[DEP0170]`). The rule/code is what you use to verify.

### Step 2 — Verify each warning is actually correct

For every warning, classify it before touching anything. **Stop and confirm before fixing.**

| Classification            | Meaning                                                               | Action                                                                                                     |
| ------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **True positive**         | The warning correctly identifies a real problem.                      | Fix the root cause (Step 3).                                                                               |
| **False positive**        | The rule misfires; the code is genuinely correct.                     | Do NOT change working code. Narrow-scope the rule or add a justified inline disable (Step 3, last resort). |
| **Outdated / stale**      | Warning about code that no longer exists or an already-handled case.  | Re-run the check; confirm it's gone. No change.                                                            |
| **Environmental / noise** | Comes from a dependency, generated file, or tooling — not our source. | Do not edit generated/vendor files. Note it; consider an ignore-path config if appropriate.                |

To confirm a classification, read the actual code at the reported location and understand _why_ the rule fired — look up the rule/code meaning if it's not obvious. A warning is only "correct" once you can explain what real risk it flags.

### Step 3 — Fix in the least-risky way

Apply fixes in this order of preference — always the smallest change that removes the **cause**, not the symptom:

1. **Fix the root cause.** Prefer the change the rule is actually asking for (e.g. `await` a floating promise, remove an unused import, replace a deprecated API with its documented successor, narrow an `unknown`).
2. **Follow project standards.** Honor [typescript.instructions.md](../../instructions/typescript.instructions.md) (no `any`, no non-null `!`, prefer type guards over `as`) and [playwright-tests.instructions.md](../../instructions/typescript.instructions.md) (never introduce `waitForTimeout`, keep page objects assertion-free). A "fix" that violates a project rule is not a fix.
3. **Apply the Fix-It-Everywhere Rule.** If the same warning pattern exists elsewhere, search the whole codebase and fix every occurrence in the same pass (see [copilot-instructions.md](../../copilot-instructions.md)). Report every location.
4. **Suppress only as a documented last resort.** If and only if the warning is a confirmed false positive AND cannot be resolved by refactoring, add the narrowest possible inline disable with a one-line comment explaining _why_ it's safe (e.g. `// eslint-disable-next-line <rule> — <reason>`, or `// @ts-expect-error — <reason>`). Never disable a whole file or edit `.jscpd.json`. Never blanket-suppress to hit zero warnings.

**Forbidden shortcuts:**

- ❌ Deleting or commenting out code just to silence a warning.
- ❌ Relaxing an assertion, weakening a type to `any`, or adding `!` to dodge a warning.
- ❌ Introducing `waitForTimeout` to quiet a Playwright timing warning.
- ❌ Blanket-disabling rules at file or project scope.
- ❌ Editing generated, vendored, or `.jscpd.json` files to hide warnings.

### Step 4 — Re-verify nothing broke

After fixing, prove the change is safe:

1. **Re-run the same check** from Step 1 — confirm the target warning is gone and **no new warnings or errors appeared**.
2. **Run the type check and lint** if you touched `.ts` files: `pnpm exec tsc --noEmit` and `pnpm lint`.
3. **Run the relevant tests** when logic changed (`pnpm test` or the affected Playwright project).
4. If a fix can't be verified safe, prefer leaving the warning documented over shipping a risky change.

### Step 5 — Report: confidence + summary

Close every run with a structured report:

- **Warnings found** — count and list (message + location + rule/code).
- **Verification** — for each, the classification (true positive / false positive / stale / noise) and the one-line reason.
- **Fixes applied** — what changed and where (link files), including every Fix-It-Everywhere location.
- **Left as-is** — any warnings intentionally not fixed, and why.
- **Verification run** — which checks/tests you re-ran and their result.
- **Confidence %** — per the [copilot-instructions.md](../../copilot-instructions.md) General rules, state your confidence that nothing is broken. If below 95%, list the specific risks and what to check together to reach 100%.

## Anti-patterns

- ❌ Silencing a warning without first confirming it's correct.
- ❌ "Fixing" the symptom (suppress) instead of the cause (refactor).
- ❌ Fixing only the one reported instance when the same pattern exists elsewhere.
- ❌ Introducing a project-standard violation (`any`, `!`, `waitForTimeout`) to clear a warning.
- ❌ Closing without a confidence % and a summary.
