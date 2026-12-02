import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkConnection, validateTarget } from './check-connection.mjs';
import { spawnSync } from 'node:child_process';

const host = 'ep-ancient-scene-bkwtygb6-pooler.c-2.ap-southeast-2.aws.neon.tech';
const url = `postgresql://quickwin_ticket01_readonly:dummy@${host}/neondb?sslmode=disable`;
const env = { QUICKWIN_ENV: 'test', QUICKWIN_TEST_DATABASE_URL: url };
test('rejects production mode, wrong hostname, role and database before connecting', async () => {
  let called = false;
  for (const value of [{...env, QUICKWIN_ENV:'production'}, {...env, QUICKWIN_TEST_DATABASE_URL:url.replace(host,'example.com')}, {...env, QUICKWIN_TEST_DATABASE_URL:url.replace('quickwin_ticket01_readonly','admin')}, {...env, QUICKWIN_TEST_DATABASE_URL:url.replace('/neondb','/production')}]) {
    const result = await checkConnection(value, async () => { called = true; });
    assert.equal(result.ok, false);
  }
  assert.equal(called, false);
});
test('forces certificate verification and removes unsafe URL options', () => {
  const target = new URL(validateTarget(env));
  assert.equal(target.searchParams.get('sslmode'), 'verify-full');
  assert.equal([...target.searchParams].length, 1);
});
test('runs a check and closes a successful test connection', async () => {
  let closed = false;
  const result = await checkConnection(env, async () => ({
    query: async sql => assert.equal(sql, 'SELECT 1'),
    end: async () => { closed = true; }
  }));
  assert.equal(result.ok, true);
  assert.equal(closed, true);
});
test('does not expose credentials from connection errors', async () => {
  const result = await checkConnection(env, async () => { throw new Error('dummy'); });
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(result).includes('dummy'), false);
});
test('CLI handles missing configuration safely', () => {
  const result = spawnSync(process.execPath, ['check-connection.mjs'], {
    cwd: new URL('.', import.meta.url), env: { QUICKWIN_ENV:'test', PATH:process.env.PATH }, encoding:'utf8'
  });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /configuration is missing/);
});
