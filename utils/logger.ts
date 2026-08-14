const RESET = '\u001B[0m';
const CYAN = '\u001B[36m';
const GREEN = '\u001B[32m';
const YELLOW = '\u001B[33m';
const RED = '\u001B[31m';
const DIM = '\u001B[2m';
const BOLD = '\u001B[1m';
const INFO_ICON = 'ℹ';
const WARNING_ICON = '⚠';
const ERROR_ICON = '✖';

const METHOD_COLOR: Record<string, string> = {
  GET: CYAN,
  POST: GREEN,
  PUT: YELLOW,
  PATCH: YELLOW,
  DELETE: RED,
};

function timestamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 23);
}

function statusColor(code: number): string {
  if (code >= 500) return RED;
  if (code >= 400) return YELLOW;
  return GREEN;
}

export class APILogger {
  private readonly recentLogs: Array<{ type: string; data: unknown }> = [];

  logRequest(method: string, url: string, headers: Record<string, string>, body?: unknown): void {
    const logEntry = { method, url, headers, body };
    this.recentLogs.push({ type: 'Request Details', data: logEntry });

    const methodColor = METHOD_COLOR[method] ?? CYAN;
    const bodyLine = body ? `\n  ${DIM}body${RESET} ${JSON.stringify(body)}` : '';
    process.stderr.write(
      `${DIM}${timestamp()}${RESET} ${BOLD}${methodColor}${method}${RESET} ${url}${bodyLine}\n`,
    );
  }

  logResponse(statusCode: number, body?: unknown): void {
    const logEntry = { statusCode, body };
    this.recentLogs.push({ type: 'Response Details', data: logEntry });

    const color = statusColor(statusCode);
    process.stderr.write(
      `${DIM}${timestamp()}${RESET} ${BOLD}${color}${statusCode}${RESET} ${DIM}${JSON.stringify(body)}${RESET}\n`,
    );
  }

  info(message: string): void {
    this.recentLogs.push({ type: 'Info', data: { message } });
    process.stderr.write(`${DIM}${timestamp()}${RESET} ${CYAN}${INFO_ICON}${RESET} ${message}\n`);
  }

  warning(message: string): void {
    this.recentLogs.push({ type: 'Warning', data: { message } });
    process.stderr.write(
      `${DIM}${timestamp()}${RESET} ${YELLOW}${WARNING_ICON}${RESET} ${message}\n`,
    );
  }

  error(message: string): void {
    this.recentLogs.push({ type: 'Error', data: { message } });
    process.stderr.write(`${DIM}${timestamp()}${RESET} ${RED}${ERROR_ICON}${RESET} ${message}\n`);
  }

  getRecentLogs(): string {
    return this.recentLogs
      .map((log) => `===${log.type}===\n${JSON.stringify(log.data, null, 4)}`)
      .join('\n\n');
  }
}
