# 0001 Documentation Policy

## Context

The framework includes tests, schemas, utilities, hooks, skills, and instructions. Behavior changes can make examples and operational guidance outdated if docs are not updated at the same time.

## Decision

Documentation updates are part of done criteria for behavior-changing work.

- Update docs in the same change when behavior changes.
- Changes that require docs review include tests, fixtures, utilities, schemas, workflows, skills, and instruction updates.
- If docs are intentionally unchanged, include a short reason in the PR description.

## Consequences

- Onboarding stays faster and more consistent.
- Fewer regressions caused by outdated guidance.
- Slightly more effort per change, but lower maintenance cost over time.
