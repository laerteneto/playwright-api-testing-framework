#!/bin/sh
# Shared initialisation for all husky hooks.
# Ensures tools managed by nvm (e.g. pnpm) are on PATH when git is
# invoked from a GUI app (VS Code, GitKraken, etc.) with a restricted environment.
# The `|| true` suppresses a non-zero exit from nvm's auto-use when the
# .nvmrc version is not installed via nvm but is already available system-wide.
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" || true
