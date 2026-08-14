# AGENTS.md

This repository's agent customization is centralized for GitHub Copilot but applies equally to any other coding agent (Codex, Claude Code, Cursor, etc.).

Start with [`.github/copilot-instructions.md`](.github/copilot-instructions.md) — the always-on rules.

Topic-scoped instructions (loaded only when relevant files are touched):

- [`.github/instructions/api-tests.instructions.md`](.github/instructions/api-tests.instructions.md) — `tests/**/*.spec.ts`
- [`.github/instructions/api-utils.instructions.md`](.github/instructions/api-utils.instructions.md) — `utils/**/*.ts`
- [`.github/instructions/api-schemas.instructions.md`](.github/instructions/api-schemas.instructions.md) — `response-schemas/**/*.json`

Invocable skills live in [`.github/skills/`](.github/skills/); slash-command-style prompts live in [`.github/prompts/`](.github/prompts/).

Custom agents live in [`.github/agents/`](.github/agents/):

- [`qa-architect.agent.md`](.github/agents/qa-architect.agent.md) — API test architecture, coverage planning, and test design strategy
- [`test-reviewer.agent.md`](.github/agents/test-reviewer.agent.md) — test quality, duplication detection, and contract validation
