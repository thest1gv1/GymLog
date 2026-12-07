import { defineConfig } from 'drizzle-kit';
import { environmentSchema } from './src/config/environment.js';
import { loadEnvFile } from 'node:process';
import { resolve } from 'node:path';

loadEnvFile(resolve(import.meta.dirname, '../../.env'));
const environment = environmentSchema.parse(process.env);

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url: environment.DATABASE_URL,
  },
});
