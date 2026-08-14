/// <reference types="node" />
import 'dotenv/config';

import { APILogger } from './utils/logger';

const processENV = process.env.TEST_ENV;
const env = processENV || 'dev';
new APILogger().info(`Test environment: ${env}`);

const config = {
  apiUrl: 'https://conduit-api.bondaracademy.com/api',
  userEmail: process.env.USER_EMAIL ?? '',
  userPassword: process.env.USER_PASSWORD ?? '',
};

if (env === 'qa') {
  config.userEmail = process.env.QA_USER_EMAIL ?? '';
  config.userPassword = process.env.QA_USER_PASSWORD ?? '';
}
if (env === 'prod') {
  config.userEmail = process.env.PROD_USER_EMAIL ?? '';
  config.userPassword = process.env.PROD_USER_PASSWORD ?? '';
}

export { config };
