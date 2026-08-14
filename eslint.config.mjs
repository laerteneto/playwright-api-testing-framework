// @ts-nocheck
// NOTE: the lint and lint:fix scripts run with --cache (see package.json).
// The cache is stored in .eslintcache (git-ignored) and speeds up local runs
// significantly by skipping files that have not changed.
// IMPORTANT: the cache does NOT auto-invalidate when you change this config
// file (rules, plugins, parser options, etc.).  After any config change, delete
// .eslintcache manually before running lint, or run: pnpm lint --no-cache once.
import typescript from '@typescript-eslint/eslint-plugin';
import playwright from 'eslint-plugin-playwright';
import unicorn from 'eslint-plugin-unicorn';
import prettierPlugin from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';
import typescriptParser from '@typescript-eslint/parser';
import checkFile from 'eslint-plugin-check-file';

const { configs: typescriptConfigs } = typescript;

// unicorn v69's filename-case also validates directory segments, so these
// standard test-tooling directories must be explicitly allowed.
const TESTS_DIR_NAME = /^__tests__$/;
const MOCKS_DIR_NAME = /^__mocks__$/;

export default [
  {
    ignores: [
      'tests-examples/**',
      'playwright-report/**',
      'allure-report/**',
      'allure-results/**',
      'test-results/**',
      '**/.features-gen/**',
      'coverage/**',
      'reports/jscpd/**',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js'],
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
    plugins: {
      '@typescript-eslint': typescript,
      playwright: playwright,
      unicorn: unicorn,
      prettier: prettierPlugin,
      'check-file': checkFile,
    },
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: ['./tsconfig.json'], // Required for "naming-convention" rule and no-floating-promises
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      ...typescriptConfigs.recommended.rules,
      ...playwright.configs['flat/recommended'].rules,

      // -----------------------------------------------------------
      // NAMING CONVENTION RULES INSIDE THE FILES
      // -----------------------------------------------------------
      '@typescript-eslint/naming-convention': [
        'error',

        // 1. Classes, Interfaces, Type Aliases, Enums -> PascalCase
        // Requirement: "PascalCase for classes"
        {
          selector: 'typeLike',
          format: ['PascalCase'],
        },

        // 2. Methods, Functions, Parameters, Class Properties -> camelCase
        // Requirement: "camelCase for methods/functions/variables"
        {
          selector: ['method', 'function', 'parameter', 'accessor', 'classProperty'],
          format: ['camelCase'],
          leadingUnderscore: 'allow', // Allows private methods like _helper()
        },

        // 3. Static readonly properties (constants) -> UPPER_CASE
        // Allows: static readonly PANEL_SELECTOR = '...'
        {
          selector: 'classProperty',
          modifiers: ['static', 'readonly'],
          format: ['UPPER_CASE'],
        },

        // 4. Variables (General) -> camelCase or PascalCase
        // Requirement: "camelCase for variables"
        // Note: PascalCase allowed for Cucumber imports (Given, When, Then)
        {
          selector: 'variable',
          format: ['camelCase', 'PascalCase'],
          leadingUnderscore: 'allow',
        },

        // 5. Constants (Global/Config) -> UPPER_CASE or camelCase
        // Requirement: "UPPER_CASE for constants"
        {
          selector: 'variable',
          modifiers: ['const'],
          format: ['UPPER_CASE', 'camelCase', 'PascalCase'],
        },

        // 6. Enum members -> UPPER_CASE
        {
          selector: 'enumMember',
          format: ['UPPER_CASE'],
        },

        // 7. Object Literal Properties & Methods -> Allow ANY format
        // CRITICAL: Allows German menu names, snake_case API keys, etc.
        {
          selector: ['objectLiteralProperty', 'objectLiteralMethod'],
          format: null,
        },
      ],

      // -----------------------------------------------------------
      // FILE NAMING CONVENTION
      // -----------------------------------------------------------
      // Enforces kebab-case for:
      //  - Files: .ts, .js, .feature, .spec.ts, .spec.js, .yml, .yaml
      // Examples:
      //  - Files: budget-planner-helper.ts, budget-planner-api.feature
      //  - Spec files: budget-planner.spec.ts, api-client.spec.js
      'unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase',
          ignore: [TESTS_DIR_NAME, MOCKS_DIR_NAME],
        },
      ],

      // Enforces kebab-case for specific folders:
      //  - Folders in: src/, features/, config/
      'check-file/folder-naming-convention': [
        'error',
        {
          'src/**/': 'KEBAB_CASE',
          'features/**/': 'KEBAB_CASE',
          'config/**/': 'KEBAB_CASE',
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
      'check-file/filename-blocklist': [
        'error',
        {
          'src/**/*.js': '*.ts',
          'features/**/*.js': '*.ts',
          'config/**/*.js': '*.ts',
          'scripts/**/*.js': '*.ts',
        },
      ],

      // -----------------------------------------------------------
      // REMAINING QUALITY RULES
      // -----------------------------------------------------------

      // Overrides - Only customize when needed with clear reasoning
      'no-undef': 'off', // TypeScript handles this better
      'no-unused-vars': 'off', // Use TypeScript version instead

      // TypeScript specific customizations
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn', // Allow with warning in tests
      '@typescript-eslint/explicit-function-return-type': 'off', // Not needed for test files

      // Playwright specific
      'playwright/expect-expect': 'off', // We use custom assertion helpers (This is because we use Cucumber and our step definitions often don't have direct assertions, but call helper functions that do)
      'playwright/no-wait-for-timeout': 'off', // Allow waitForTimeout for specific timing needs in complex UI interactions
      'playwright/no-standalone-expect': 'off', // Allow standalone expects in step definitions since we are using BDD
      'playwright/no-skipped-test': ['warn', { allowConditional: true }], // Allow runtime conditional test.skip(condition, reason) for data/context-dependent BDD scenarios
      'playwright/no-conditional-in-test': 'off',

      // Project-specific code quality rules
      'max-params': ['warn', 6], // Flag functions with too many parameters
      'no-param-reassign': ['error', { props: false }], // Allow property mutation

      // Catch empty block statements (e.g. empty if statements)
      'no-empty': 'error',

      // Prevent floating Promises (crucial for Playwright actions)
      '@typescript-eslint/no-floating-promises': 'error',

      // Debugging and logging
      'no-debugger': 'warn', //Warns when 'debugger' or 'console.log' is left in tests.
      // Guard rail: all diagnostics must go through the logger
      // (src/services/logger). Raw stream I/O is centralized in the two
      // console-writer modules, which use process.std*.write (not console.*),
      // so no exception is needed here.
      'no-console': 'error',

      // Prettier integration - enforce LF line endings via Prettier
      'prettier/prettier': ['error', { endOfLine: 'lf' }], // Shows formatting violations as ESLint errors
    },
  },
  // Prettier must be last to override formatting rules
  prettierConfig,
  {
    // Override rules for tests and mocks to allow special folder names
    files: ['**/__tests__/**/*', '**/__mocks__/**/*'],
    rules: {
      'check-file/folder-naming-convention': 'off',
      // These are Vitest unit tests, not Playwright tests. eslint-plugin-playwright's
      // no-duplicate-hooks misfires on Vitest's beforeEach/afterEach pairs (reporting an
      // empty hook name), so it is disabled for this directory only. Playwright BDD step
      // definitions live under features/ and keep the rule.
      'playwright/no-duplicate-hooks': 'off',
    },
  },
];
