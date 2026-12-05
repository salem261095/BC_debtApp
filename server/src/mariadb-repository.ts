import { createPool, type RowDataPacket } from 'mysql2/promise';
import { transactionById, type Repository, type Transaction } from './repository.js';

export function createMariaDBRepository(env: NodeJS.ProcessEnv): Repository {
  const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT = '3306' } = env;
  if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) {
    throw new Error('Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME before starting the API.');
  }

  const port = Number(DB_PORT);
  if (!/^\d+$/.test(DB_PORT) || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Set DB_PORT to a port between 1 and 65535.');
  }

  const pool = createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port,
    connectionLimit: 10,
    waitForConnections: false,
    supportBigNumbers: true,
    bigNumberStrings: true,
    dateStrings: true,
    connectTimeout: 3000,
  });

  return {
    async checkConnection(): Promise<void> {
      await pool.query({ sql: 'SELECT 1', timeout: 3000 });
    },

    async findTransactionById(id: number): Promise<Transaction | null> {
      const [rows] = await pool.execute<(RowDataPacket & Transaction)[]>({
        sql: transactionById,
        timeout: 3000,
      }, [id]);
      return rows[0] ?? null;
    },

    async close(): Promise<void> {
      await pool.end();
    },
  };
}
