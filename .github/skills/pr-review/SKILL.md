---
name: pr-review
description: 'Use when the user asks to review, evaluate, respond to, or counter-argue a Pull Request comment from a reviewer (human or bot like Copilot/Sonar/CodeRabbit). Produces an evaluation, a code fix (if applicable), and a professional English reply formatted in markdown.'
argument-hint: 'Paste the PR comment, optionally with the file/line it refers to'
---

# PR Comment Review

Acts as an expert senior developer evaluating a PR comment, then either applying the suggested fix or producing a technical counter-argument.

## When to use

- A reviewer left a comment on a PR (suggestion, question, criticism)
- A bot reviewer (Copilot, Sonar, CodeRabbit, etc.) flagged something
- I need to decide whether to apply a suggested change and how to reply

## Procedure

### Step 1 — Evaluate

Analyze the comment against the actual code context:

- Read the file(s) and surrounding code the comment refers to.
- Determine whether the reviewer's reasoning is **technically correct**.
- Decide one of three outcomes:
  - ✅ **Makes sense** — apply the change
  - ⚠️ **Partially valid** — the concern is real but the proposed fix is wrong; propose a better alternative
  - ❌ **Doesn't make sense** — counter-argue with evidence

### Step 2a — If the comment MAKES SENSE

1. Briefly explain **why** it's a good suggestion (1–2 sentences).
2. Apply the fix to the code (following `copilot-instructions.md` — including Fix-It-Everywhere: search for the same pattern elsewhere). If the fix would introduce duplication or a new file/helper, use the [**`reuse-first`**](../reuse-first/SKILL.md) skill before writing anything.
3. Draft a polite, professional, **brief** reply for the reviewer in English, in markdown:

   ```markdown
   > Good catch — [why]. Fixed by [what changed]. [Optional: note about other locations updated via Fix-It-Everywhere.]
   ```

### Step 2b — If PARTIALLY valid

1. Acknowledge the valid concern.
2. Explain why the **proposed fix** is wrong (side effects, breaks invariant, etc.).
3. Propose and implement a better fix.
4. Draft a reply that thanks them, explains the alternative, and shows the change.

### Step 2c — If the comment DOES NOT MAKE SENSE

1. State clearly **why** the suggestion is flawed (links to docs, code references, or invariants when possible).
2. Don't change the code.
3. Draft a polite, professional, **technically sound** counter-argument in English, in markdown:

   ```markdown
   > Thanks for the review. I'd push back on this — [reasoning with evidence]. [Optional: link to docs or related code.]
   ```

## Rules

- **All output (replies, comments, commit messages) MUST be in English.** Chat replies to me can be in my language.
- **All replies must be in markdown** so they can be pasted directly into GitHub.
- **Never apologize unnecessarily.** If the reviewer is wrong, say so professionally.
- **Cite evidence** when counter-arguing (specific lines, doc URLs, test results).
- **Don't capitulate to bot reviewers** without checking. They produce false positives. Treat them with the same scrutiny as humans.

## Tone guide

- Concise — no fluff, no "I appreciate your feedback".
- Direct — "Good catch", "Fair point", "I'd push back on this", "Both work; here's why I chose X".
- Professional but not corporate. Avoid emoji unless the reviewer used them first.
