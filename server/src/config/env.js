import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

const serverRoot = path.resolve(import.meta.dirname, '../..');

dotenv.config({ path: path.join(serverRoot, '.env'), quiet: true });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().default('http://localhost:5273'),
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive(),
  // The name is placed inside CREATE DATABASE, where placeholders are not allowed.
  DB_NAME: z.string().regex(/^\w+$/, 'use only letters, numbers and underscores'),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().default(''),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default('8h'),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error('\nInvalid or missing values in server/.env (see server/.env.example):');
  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;
export const uploadsDir = path.join(serverRoot, 'uploads');
