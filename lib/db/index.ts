import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as schema from './schema'

const globalForDb = globalThis as unknown as { bhoomiPool?: Pool }

// Reuse one pool across dev hot reloads so connections do not pile up.
export const pool = globalForDb.bhoomiPool ?? new Pool({ connectionString: process.env.DATABASE_URL })
if (process.env.NODE_ENV !== 'production') globalForDb.bhoomiPool = pool

export const db = drizzle(pool, { schema })
