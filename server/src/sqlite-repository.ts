import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { transactionById, type Repository, type Transaction } from './repository.js';

export function createSQLiteRepository(env: NodeJS.ProcessEnv): Repository {
  const path = env.SQLITE_PATH ?? join(tmpdir(), 'bc-debt-dev.sqlite');
  if (!path.trim() || path === ':memory:') {
    throw new Error('SQLITE_PATH must be a database file path.');
  }

  const schema = readFileSync(new URL('../db/schema.sqlite.sql', import.meta.url), 'utf8');
  const seed = env.SQLITE_SEED === '1'
    ? readFileSync(new URL('../db/seed.sqlite.sql', import.meta.url), 'utf8')
    : undefined;
  const db = new DatabaseSync(path);

  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;');
    db.exec('BEGIN IMMEDIATE');
    db.exec(schema);
    if (seed) {
      db.exec(seed);
    }
    db.exec('COMMIT');
  } catch (error) {
    db.close();
    throw error;
  }
  return new SQLiteRepository(db);
}

class SQLiteRepository implements Repository {
  constructor(private readonly db: DatabaseSync) {}

  async checkConnection(): Promise<void> {
    this.db.prepare('SELECT 1').get();
  }

  async findTransactionById(id: number): Promise<Transaction | null> {
    const row = this.db.prepare(transactionById).get(id) as Transaction | undefined;
    return row ?? null;
  }

  async close(): Promise<void> {
    this.db.close();
  }
}
