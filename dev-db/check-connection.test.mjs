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
  const queries = [];
  const result = await checkConnection(env, async () => ({
    query: async sql => queries.push(sql),
    end: async () => { closed = true; }
  }));
  assert.equal(result.ok, true);
  assert.deepEqual(queries, ['BEGIN READ ONLY', 'SELECT 1', 'ROLLBACK']);
  assert.equal(closed, true);
});
test('rejects unsafe configuration before connecting', async () => {
  const bad = [url.replace('postgresql:', 'https:'), url.replace(host, host + '.evil.com'), url.replace(host, host + ':5433'), url.replace(':dummy@', ':@'), url.replace('quickwin_ticket01_readonly', '%FF'), url.replace('quickwin_ticket01_readonly', '%ZZ')];
  for (const value of [...bad.map(target => ({...env, QUICKWIN_TEST_DATABASE_URL:target})), {...env, NODE_TLS_REJECT_UNAUTHORIZED:'0'}]) {
    let called = false;
    const result = await checkConnection(value, () => { called = true; throw new Error('called'); });
    assert.equal(result.ok, false);
    assert.equal(called, false);
  }
});
test('installed PostgreSQL driver imports and keeps TLS verification enabled', async () => {
  const { Client } = (await import('pg')).default;
  assert.equal(typeof Client, 'function');
  const client = new Client({connectionString: validateTarget(env)});
  assert.ok(client.connectionParameters.ssl);
  assert.notEqual(client.connectionParameters.ssl.rejectUnauthorized, false);
});
test('removes injected connection options', () => {
  const target = new URL(validateTarget({...env, QUICKWIN_TEST_DATABASE_URL:url + '&host=evil.com&sslrootcert=bad&options=bad'}));
  assert.deepEqual([...target.searchParams.keys()], ['sslmode']);
});
test('rejects inherited PostgreSQL environment settings before connecting', async () => {
  for (const name of ['PGPORT', 'PGOPTIONS', 'PGSSLMODE']) {
    let called = false;
    const result = await checkConnection({...env, [name]: 'unexpected'}, () => { called = true; });
    assert.equal(result.ok, false);
    assert.equal(called, false);
    assert.match(result.message, /PostgreSQL environment settings/);
  }
});
test('closes the client on query failure without leaking details', async () => {
  let closed = false;
  const result = await checkConnection(env, async () => ({ query: async () => {throw new Error('private-detail');}, end: async () => {closed = true;} }));
  assert.equal(result.ok, false);
  assert.equal(closed, true);
  assert.doesNotMatch(JSON.stringify(result), /private-detail|dummy/);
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
