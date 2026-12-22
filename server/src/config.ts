import 'dotenv/config';
import { z } from 'zod';

const bool = z
  .enum(['true', 'false', '1', '0', ''])
  .optional()
  .transform((v) => v === 'true' || v === '1');

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATA_MODE: z.enum(['auto', 'mongodb', 'demo']).default('auto'),
  MONGODB_URI: z.string().trim().optional(),
  AUTO_SEED: bool,
  ENABLE_REQUEST_LOGGING: bool,
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SERVE_CLIENT: bool,
});

export interface AppConfig {
  env: 'development' | 'production' | 'test';
  port: number;
  dataMode: 'auto' | 'mongodb' | 'demo';
  mongoUri?: string;
  autoSeed: boolean;
  requestLoggingEnabled: boolean;
  corsOrigins: string[];
  serveClient: boolean;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = EnvSchema.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration — ${issues}`);
  }
  const e = parsed.data;
  return {
    env: e.NODE_ENV,
    port: e.PORT,
    dataMode: e.DATA_MODE,
    mongoUri: e.MONGODB_URI || undefined,
    autoSeed: e.AUTO_SEED,
    requestLoggingEnabled: e.ENABLE_REQUEST_LOGGING,
    corsOrigins: e.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean),
    serveClient: e.SERVE_CLIENT,
  };
}
