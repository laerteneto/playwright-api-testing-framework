import { test, APIRequestContext, APIResponse } from '@playwright/test';
import { APILogger } from './logger';

type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export class RequestHandler {
  private readonly request: APIRequestContext;
  private readonly logger: APILogger;
  private baseUrl: string | undefined;
  private readonly defaultBaseUrl: string;
  private apiPath: string = '';
  private queryParams: object = {};
  private apiHeaders: Record<string, string> = {};
  private apiBody: object = {};
  private readonly defaultAuthToken: string;
  private clearAuthFlag: boolean | undefined;

  constructor(
    request: APIRequestContext,
    apiBaseUrl: string,
    logger: APILogger,
    authToken: string = '',
  ) {
    this.request = request;
    this.defaultBaseUrl = apiBaseUrl;
    this.logger = logger;
    this.defaultAuthToken = authToken;
  }

  url(url: string) {
    this.baseUrl = url;
    return this;
  }

  path(path: string) {
    this.apiPath = path;
    return this;
  }

  params(params: object) {
    this.queryParams = params;
    return this;
  }

  headers(headers: Record<string, string>) {
    this.apiHeaders = headers;
    return this;
  }

  body(body: object) {
    this.apiBody = body;
    return this;
  }

  clearAuth() {
    this.clearAuthFlag = true;
    return this;
  }

  async getRequest<T = unknown>(statusCode: number): Promise<T> {
    return this.executeRequest<T>('GET', statusCode, this.getRequest, (url, headers) =>
      this.request.get(url, { headers }),
    );
  }

  async postRequest<T = unknown>(statusCode: number): Promise<T> {
    const requestBody = this.apiBody;
    return this.executeRequest<T>(
      'POST',
      statusCode,
      this.postRequest,
      (url, headers) =>
        this.request.post(url, {
          headers,
          data: requestBody,
        }),
      requestBody,
    );
  }

  async putRequest<T = unknown>(statusCode: number): Promise<T> {
    const requestBody = this.apiBody;
    return this.executeRequest<T>(
      'PUT',
      statusCode,
      this.putRequest,
      (url, headers) =>
        this.request.put(url, {
          headers,
          data: requestBody,
        }),
      requestBody,
    );
  }

  async deleteRequest<T = unknown>(statusCode: number): Promise<T> {
    return this.executeRequest<T>('DELETE', statusCode, this.deleteRequest, (url, headers) =>
      this.request.delete(url, { headers }),
    );
  }

  private async executeRequest<T>(
    method: RequestMethod,
    expectedStatus: number,
    callingMethod: (...args: never[]) => unknown,
    sendRequest: (url: string, headers: Record<string, string>) => Promise<APIResponse>,
    requestBody?: object,
  ): Promise<T> {
    let responseJSON: unknown = {};
    const url = this.getUrl();

    await test.step(`${method} request to: ${url}`, async () => {
      const headers = this.getHeaders();
      this.logger.logRequest(method, url, headers, requestBody);

      const response = await sendRequest(url, headers);
      this.cleanupFields();

      const actualStatus = response.status();
      try {
        responseJSON = await response.json();
      } catch {
        responseJSON = {};
      }

      this.logger.logResponse(actualStatus, responseJSON);
      this.statusCodeValidator(actualStatus, expectedStatus, callingMethod);
    });

    return responseJSON as T;
  }

  private getUrl() {
    const url = new URL(`${this.baseUrl ?? this.defaultBaseUrl}${this.apiPath}`);
    for (const [key, value] of Object.entries(this.queryParams)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  private statusCodeValidator(
    actualStatus: number,
    expectStatus: number,
    callingMethod: (...args: never[]) => unknown,
  ) {
    if (actualStatus !== expectStatus) {
      const logs = this.logger.getRecentLogs();
      const statusError: Error = new Error(
        `Expected status ${expectStatus} but got ${actualStatus}\n\nRecent API Activity: \n${logs}`,
      );
      const errorWithStack = Error as ErrorConstructor & {
        captureStackTrace?: (
          target: object,
          constructorOpt?: (...args: never[]) => unknown,
        ) => void;
      };
      errorWithStack.captureStackTrace?.(statusError, callingMethod);
      throw statusError;
    }
  }

  private getHeaders() {
    if (!this.clearAuthFlag) {
      this.apiHeaders['Authorization'] = this.apiHeaders['Authorization'] || this.defaultAuthToken;
    }
    return this.apiHeaders;
  }

  private cleanupFields() {
    this.apiBody = {};
    this.apiHeaders = {};
    this.baseUrl = undefined;
    this.apiPath = '';
    this.queryParams = {};
    this.clearAuthFlag = false;
  }
}
