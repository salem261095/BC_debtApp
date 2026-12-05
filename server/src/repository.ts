import { createSQLiteRepository } from './sqlite-repository.js';
import { createMariaDBRepository } from './mariadb-repository.js';

export interface Transaction {
  id: number;
  client_id: number;
  user_id: number;
  shift: 'morning' | 'evening';
  type: 'debt' | 'payment';
  amount: string;
  notes: string | null;
  created_at: string;
  updated_at: string | null;
  updated_by: number | null;
}

export type SqlValue = string | number | null | Uint8Array;

export interface SqlExecutor {
  query<Row>(sql: string, params?: SqlValue[]): Promise<Row[]>;
  execute(sql: string, params?: SqlValue[]): Promise<{ lastInsertId: number; changes: number }>;
}

export function isDuplicate(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const { code, errcode } = error as Error & { code?: string; errcode?: number };
  return code === 'ER_DUP_ENTRY' || errcode === 1555 || errcode === 2067;
}

export interface Repository extends SqlExecutor {
  checkConnection(): Promise<void>;
  findTransactionById(id: number): Promise<Transaction | null>;
  transaction<T>(action: (sql: SqlExecutor) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export const transactionById =
  `SELECT id, client_id, user_id, shift, type, amount, notes, created_at, updated_at, updated_by
   FROM transactions WHERE id = ?`;

export function createRepository(env = process.env): Repository {
  const driver = (env.DB_DRIVER ?? 'mariadb').toLowerCase();
  if (driver === 'sqlite') {
    if (env.NODE_ENV === 'production') {
      throw new Error('SQLite is unavailable in production.');
    }
    return createSQLiteRepository(env);
  }
  if (driver === 'mariadb') {
    return createMariaDBRepository(env);
  }
  throw new Error(`Unsupported DB_DRIVER: ${driver}`);
}
