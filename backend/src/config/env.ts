import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });
dotenv.config({ path: path.join(backendRoot, '..', '.env') });

export interface AppConfig {
  nodeEnv: string;
  port: number;
  dbFile: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  logLevel: string;
  isTest: boolean;
}

function parseOrigins(value: string | undefined): string[] {
  const fallback = [
    'http://localhost:8100',
    'http://localhost:4200',
    'http://127.0.0.1:8100',
    'http://127.0.0.1:4200',
  ];
  if (!value || value.trim() === '') {
    return fallback;
  }
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function loadConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const nodeEnv = overrides.nodeEnv ?? process.env.NODE_ENV ?? 'development';
  const dbFile =
    overrides.dbFile ??
    process.env.DB_FILE ??
    path.join(backendRoot, 'data', 'store.sqlite');

  return {
    nodeEnv,
    port: overrides.port ?? Number(process.env.PORT ?? 8887),
    dbFile: path.isAbsolute(dbFile) ? dbFile : path.resolve(backendRoot, dbFile),
    jwtSecret: overrides.jwtSecret ?? process.env.JWT_SECRET ?? 'dev-only-change-me',
    jwtExpiresIn: overrides.jwtExpiresIn ?? process.env.JWT_EXPIRES_IN ?? '7d',
    corsOrigins: overrides.corsOrigins ?? parseOrigins(process.env.CORS_ORIGINS),
    logLevel: overrides.logLevel ?? process.env.LOG_LEVEL ?? (nodeEnv === 'test' ? 'silent' : 'info'),
    isTest: nodeEnv === 'test',
  };
}

export { backendRoot };
