<h1 align="center">Playwright API Testing Framework</h1>

<p align="center">
  A production-ready API test automation framework built with Playwright and TypeScript.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Playwright-1.66-45BA4B?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
</p>

---

## About

This repository is a reusable Playwright API testing framework built with TypeScript.

It provides a practical structure for endpoint testing, schema validation, API diagnostics, and deterministic test data lifecycle management.

Use it as a baseline to build and evolve your own API automation suite.

## What's Inside

| Feature                      | Description                                                          |
| ---------------------------- | -------------------------------------------------------------------- |
| **Fluent request handler**   | Chainable API client — `api.path().params().body().postRequest(201)` |
| **Custom expect matchers**   | `shouldEqual`, `shouldMatchSchema` with rich failure output          |
| **JSON schema validation**   | AJV-powered response validation with auto-generated schemas          |
| **API logger**               | Full request/response context attached to failed tests               |
| **Auth token fixture**       | Worker-scoped token created once and reused across tests             |
| **Multi-environment config** | Switch environments with `TEST_ENV=qa`                               |

```
├── helpers/            # Auth token creation
├── response-schemas/   # JSON schemas per endpoint
├── tests/              # Test specs
├── utils/              # Request handler, fixtures, logger, custom expect
└── api-test.config.ts  # Environment configuration
```

## Getting Started

```bash
pnpm install
pnpm test                     # run the suite
pnpm exec playwright show-report  # open the HTML report
```

Run against a different environment:

```bash
TEST_ENV=qa pnpm test
```

## API Under Test

This framework tests the **Conduit API**:

| Environment | API URL                                                                                |
| ----------- | -------------------------------------------------------------------------------------- |
| **dev**     | [https://conduit-api.bondaracademy.com/api](https://conduit-api.bondaracademy.com/api) |
| **qa**      | [https://conduit-api.bondaracademy.com/api](https://conduit-api.bondaracademy.com/api) |
| **prod**    | [https://conduit-api.bondaracademy.com/api](https://conduit-api.bondaracademy.com/api) |

The website that consumes this API is located at [https://conduit.bondaracademy.com](https://conduit.bondaracademy.com).

By default, tests run against the **dev** environment. Set `TEST_ENV` to switch environments.

## Continuous Integration

| Workflow          | When                        | What it runs                                                           |
| ----------------- | --------------------------- | ---------------------------------------------------------------------- |
| **Run API Tests** | Pull requests and pushes    | Quality gates and every test                                           |
| **Nightly**       | Monday to Friday, 03:00 UTC | Every test (2 retries) and a dependency audit (high and critical only) |

Both need the `USER_EMAIL` and `USER_PASSWORD` repository secrets.

## Documentation

- [docs/index.md](docs/index.md) for framework documentation and navigation.
- [docs/husky.md](docs/husky.md) for how hooks work and machine setup steps (macOS, Linux, and Windows).
- Update docs when behavior changes in tests, schemas, utilities, workflows, skills, or instructions.
- Decision log is in [docs/decisions](docs/decisions/README.md).

Enable Husky hooks on a new machine:

```bash
git config core.hooksPath .husky
```

---

<p align="center"><sub>Licensed under Apache 2.0</p>
