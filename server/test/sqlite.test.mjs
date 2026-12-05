import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createRepository } from '../dist/repository.js';

test('SQLite persists exact ledger amounts across restarts', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'bc-debt-sqlite-test-'));
  const env = { DB_DRIVER: 'sqlite', SQLITE_PATH: join(directory, 'test.sqlite') };

  try {
    const seeded = createRepository({ ...env, SQLITE_SEED: '1' });
    try {
      await seeded.checkConnection();
      const transaction = await seeded.findTransactionById(1001);
      assert.equal(transaction?.amount, '18446744073709551615');
      assert.equal(transaction?.shift, 'morning');
      assert.equal(await seeded.findTransactionById(999), null);
    } finally {
      await seeded.close();
    }

    const reopened = createRepository(env);
    try {
      assert.equal((await reopened.findTransactionById(1001))?.amount, '18446744073709551615');
    } finally {
      await reopened.close();
    }
  } finally {
    rmSync(env.SQLITE_PATH, { force: true });
    rmdirSync(directory);
  }
});
