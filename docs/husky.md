# Husky Hooks Guide

This project uses Husky to run quality gates before commit and push.

## How It Works

- Git reads hooks from `.husky/`.
- Hooks run shell scripts for checks such as lint, typecheck, and full verification.
- This project follows a strict policy: `pnpm` must be available, or hooks fail fast.

Current project hooks:

- `commit-msg`: commit message validation
- `pre-commit`: staged checks and quality gates
- `pre-push`: `pnpm verify:all`
- `post-checkout`, `post-merge`, `post-rewrite`: dependency refresh when `pnpm-lock.yaml` changes

## Enable Husky on a New Machine

Use these steps after cloning or after creating a fresh local Git repository.

1. Install dependencies.

```bash
pnpm install
```

1. Ensure hooks path points to `.husky`.

```bash
git config core.hooksPath .husky
```

1. Confirm configuration.

```bash
git config --get core.hooksPath
```

Expected output:

```text
.husky
```

## Unix (macOS and Linux)

1. Ensure hook files are executable.

```bash
chmod +x .husky/*
```

1. Ensure `pnpm` is available in your shell.

```bash
pnpm --version
```

## Windows Notes

- Use Git Bash (or a terminal that supports `sh`) because Husky hooks are shell scripts.
- `chmod` is usually not required on Windows.
- Ensure `pnpm` is on PATH in the shell used by Git.
- If using a GUI client, verify it inherits your Node and pnpm environment.

## Quick Validation

Test that hooks are active:

```bash
git config --get core.hooksPath
pnpm lint
pnpm compile
```

Then perform a local commit to confirm `pre-commit` and `commit-msg` execute.

## Troubleshooting

- Hook did not run: confirm `git config --get core.hooksPath` returns `.husky`.
- `pnpm` not found: install pnpm and restart terminal or GUI Git client.
- Hooks fail after lockfile changes: run `pnpm install --frozen-lockfile` manually and retry.
