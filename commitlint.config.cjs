/** @type {import('@commitlint/types').UserConfig} */
const config = {
  extends: ['@commitlint/config-conventional'],
  ignores: [
    (message) => /^chore\(.*\):\s[Bb]ump/.test(message) || message.includes('dependabot[bot]'),
    // Legacy non-conventional squash commit merged before PR title validation was enforced
    (message) => message.startsWith('Psp 467 - 1 Password an OTP'),
    // Auto-generated git merge commits cannot follow Conventional Commits format
    (message) => /^Merge branch\b/.test(message) || /^Merge pull request\b/.test(message),
  ],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat', // New feature
        'fix', // Bug fix
        'docs', // Documentation changes
        'style', // Code style changes (formatting, missing semicolons, etc.)
        'refactor', // Code refactoring
        'perf', // Performance improvements
        'test', // Adding or updating tests
        'chore', // Build process or auxiliary tool changes
        'ci', // CI/CD configuration changes
        'revert', // Reverting a previous commit
        'build', // Changes that affect the build system
      ],
    ],
    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'header-max-length': [2, 'always', 100],
  },
};

module.exports = config;
