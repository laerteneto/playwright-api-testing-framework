# Testing Guide

This guide explains how to add and maintain API tests in this repository.

## Test Location and Naming

- Place specs in `tests/`.
- Use `*.spec.ts` naming.
- Keep test titles explicit about endpoint and behavior.

## Core Rules

- One test should validate one primary behavior.
- Cover both positive and negative scenarios where relevant.
- Reuse fixtures and utility patterns before adding new abstractions.
- Keep tests deterministic and independent.
- Always clean created resources in `finally`.

## Data and Cleanup

- Generate unique test data with `Date.now()` suffixes.
- Track created IDs or slugs in local variables.
- Delete created resources in reverse order when needed.

## Request Style

Use `api` from fixtures and fluent request calls.

```ts
const response = await api
  .path('/articles')
  .body(createArticleBody(`Article ${Date.now()}`))
  .postRequest(201);
```

## Assertions

- Use custom expect matchers from `utils/custom-expect.ts`.
- Use `shouldMatchSchema` when a schema exists.
- Keep assertions behavior-focused and readable.

```ts
await expect(response).shouldMatchSchema('articles', 'POST_articles');
expect(response.article.title).shouldEqual(title);
```

## Husky Hooks

- This project uses Husky hooks as local quality gates.
- Hooks run on commit and push, and require `pnpm` to be available.
- Setup and platform details are documented in [Husky Hooks Guide](husky.md).
