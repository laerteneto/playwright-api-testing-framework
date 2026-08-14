import { expect as baseExpect } from '@playwright/test';
import { APILogger } from './logger';
import { validateSchema } from './schema-validator';
import { getErrorMessage } from './error-message';

let apiLogger: APILogger;

type MatcherUtilsSubset = {
  matcherHint: (
    matcherName: string,
    received?: unknown,
    expected?: unknown,
    options?: { isNot: boolean },
  ) => string;
  printExpected: (expected: unknown) => string;
  printReceived: (received: unknown) => string;
};

type AssertionFn = () => void;

const executeMatcher = (
  matcherName: string,
  received: unknown,
  expected: unknown,
  isNot: boolean,
  utils: MatcherUtilsSubset,
  assertion: AssertionFn,
) => {
  let pass: boolean;
  let logs = '';
  let assertionErrorMessage = '';

  try {
    assertion();
    pass = true;
    if (isNot) {
      logs = apiLogger.getRecentLogs();
    }
  } catch (error: unknown) {
    pass = false;
    logs = apiLogger.getRecentLogs();
    assertionErrorMessage = getErrorMessage(error);
  }

  const hint = isNot ? 'not' : '';
  const assertionSection = assertionErrorMessage
    ? 'Assertion Error: ' + assertionErrorMessage + '\n\n'
    : '';
  const message =
    utils.matcherHint(matcherName, undefined, undefined, { isNot }) +
    '\n\n' +
    `Expected: ${hint} ${utils.printExpected(expected)}\n` +
    `Received: ${utils.printReceived(received)}\n\n` +
    assertionSection +
    `Recent API Activity: \n${logs}`;

  return {
    message: () => message,
    pass,
  };
};

export const setCustomExpectLogger = (logger: APILogger) => {
  apiLogger = logger;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace PlaywrightTest {
    interface Matchers<R, T> {
      shouldEqual(expected: T): R;
      shouldBeLessThanOrEqual(expected: T): R;
      shouldMatchSchema(dirName: string, fileName: string, createSchemaFlag?: boolean): Promise<R>;
    }
  }
}

export const expect = baseExpect.extend({
  async shouldMatchSchema(
    received: unknown,
    dirName: string,
    fileName: string,
    createSchemaFlag: boolean = false,
  ) {
    let pass: boolean;
    let message: string = '';

    try {
      await validateSchema(dirName, fileName, received, createSchemaFlag);
      pass = true;
      message = 'Schema validation passed';
    } catch (e: unknown) {
      pass = false;
      const logs = apiLogger.getRecentLogs();
      message = `${getErrorMessage(e)}\n\nRecent API Activity: \n${logs}`;
    }

    return {
      message: () => message,
      pass,
    };
  },
  shouldEqual(received: unknown, expected: unknown) {
    return executeMatcher('shouldEqual', received, expected, this.isNot, this.utils, () =>
      baseExpect(received).toEqual(expected),
    );
  },
  shouldBeLessThanOrEqual(received: number, expected: number) {
    return executeMatcher(
      'shouldBeLessThanOrEqual',
      received,
      expected,
      this.isNot,
      this.utils,
      () => baseExpect(received).toBeLessThanOrEqual(expected),
    );
  },
});
