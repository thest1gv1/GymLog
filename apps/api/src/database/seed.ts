import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { environmentSchema } from '../config/environment.js';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { users } from './schema/index.js';

const DEV_USER_ID = '00000000-0000-7000-8000-000000000001';

loadEnvFile(resolve(import.meta.dirname, '../../../../.env'));

const environment = environmentSchema.parse(process.env);

const pool = new Pool({
  connectionString: environment.DATABASE_URL,
});

const db = drizzle({ client: pool });

try {
  await db
    .insert(users)
    .values({ id: DEV_USER_ID })
    .onConflictDoNothing({ target: users.id });
} finally {
  await pool.end();
}
