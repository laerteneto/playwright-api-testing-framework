import { RequestHandler } from '../utils/request-handler';
import { config } from '../api-test.config';
import { APILogger } from '../utils/logger';
import { request } from '@playwright/test';

type LoginResponse = {
  user: {
    token: string;
  };
};

export async function createToken(email: string, password: string) {
  const context = await request.newContext();
  const logger = new APILogger();
  const api = new RequestHandler(context, config.apiUrl, logger);

  try {
    const tokenResponse = await api
      .path('/users/login')
      .body({ user: { email: email, password: password } })
      .postRequest<LoginResponse>(200);
    return 'Token ' + tokenResponse.user.token;
  } catch (error) {
    const errorWithStack = Error as ErrorConstructor & {
      captureStackTrace?: (target: object, constructorOpt?: (...args: never[]) => unknown) => void;
    };
    if (error && typeof error === 'object') {
      errorWithStack.captureStackTrace?.(error, createToken);
    }
    throw error;
  } finally {
    await context.dispose();
  }
}
