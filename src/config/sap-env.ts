import { existsSync } from 'node:fs';
import path from 'node:path';

const MAX_UI_TIMEOUT_MS = 180_000;
const envPath = path.resolve(__dirname, '..', '..', '.env');

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

function requiredEnvironmentVariable(name: 'SAP_URL' | 'SAP_USERNAME' | 'SAP_PASSWORD'): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function boundedTimeout(name: 'SAP_UI_TIMEOUT_MS' | 'SAP_PAGE_RENDER_TIMEOUT_MS', defaultValue: number, maximum: number): number {
  const rawValue = process.env[name] ?? String(defaultValue);
  const value = Number(rawValue);

  if (!Number.isInteger(value) || value <= 0 || value > maximum) {
    throw new Error(`${name} must be an integer from 1 to ${maximum}`);
  }

  return value;
}

const uiTimeoutMs = boundedTimeout('SAP_UI_TIMEOUT_MS', MAX_UI_TIMEOUT_MS, MAX_UI_TIMEOUT_MS);

export const sapEnvironment = {
  url: requiredEnvironmentVariable('SAP_URL'),
  username: requiredEnvironmentVariable('SAP_USERNAME'),
  password: requiredEnvironmentVariable('SAP_PASSWORD'),
  uiTimeoutMs,
  pageRenderTimeoutMs: boundedTimeout('SAP_PAGE_RENDER_TIMEOUT_MS', 120_000, uiTimeoutMs),
};