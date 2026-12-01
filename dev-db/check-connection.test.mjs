import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkConnection } from './check-connection.mjs';

test('rejects non-development environment without connecting', async () => {
  let called = false;
  const result = await checkConnection({ QUICKWIN_ENV: 'production' }, async () => { called = true; });
  assert.equal(result.ok, false);
  assert.equal(called, false);
});

test('accepts a successful test connection and closes it', async () => {
  let closed = false;
  const result = await checkConnection({ QUICKWIN_ENV: 'test', QUICKWIN_TEST_DATABASE_URL: 'test-only' }, async () => ({
    query: async (sql) => assert.equal(sql, 'SELECT 1'),
    end: async () => { closed = true; }
  }));
  assert.equal(result.ok, true);
  assert.equal(closed, true);
});

test('does not expose connection errors or credentials', async () => {
  const result = await checkConnection({ QUICKWIN_ENV: 'test', QUICKWIN_TEST_DATABASE_URL: 'secret' }, async () => { throw new Error('secret'); });
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(result).includes('secret'), false);
});
