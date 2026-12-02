// Command-line development check only. Do not expose as a web endpoint.
import { pathToFileURL } from 'node:url';

const TEST_HOST = 'ep-ancient-scene-bkwtygb6-pooler.c-2.ap-southeast-2.aws.neon.tech';
const TEST_DATABASE = 'neondb';
const TEST_ROLE = 'quickwin_ticket01_readonly';

export function validateTarget(env) {
  if (env.NODE_TLS_REJECT_UNAUTHORIZED === '0') throw new Error('TLS certificate verification must be enabled.');
  if (Object.keys(env).some(key => /^PG/i.test(key) && env[key])) {
    throw new Error('Remove PostgreSQL environment settings before running this check.');
  }
  if (!['development', 'test'].includes(env.QUICKWIN_ENV)) {
    throw new Error('Select the development or test environment.');
  }
  if (!env.QUICKWIN_TEST_DATABASE_URL) throw new Error('Test database configuration is missing.');
  let url;
  try { url = new URL(env.QUICKWIN_TEST_DATABASE_URL); } catch { throw new Error('Invalid test database configuration.'); }
  let username;
  try { username = decodeURIComponent(url.username); } catch { throw new Error('Invalid test database configuration.'); }
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
      url.hostname !== TEST_HOST || (url.port && url.port !== '5432') ||
      username !== TEST_ROLE ||
      url.pathname !== '/' + TEST_DATABASE || !url.password) {
    throw new Error('Connection target is not the approved test database.');
  }
  // Permit only the exact endpoint/role/database. Discard URL options before
  // forcing strict certificate and hostname verification.
  url.search = '';
  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}

export async function checkConnection(env, connect) {
  let connectionString;
  try { connectionString = validateTarget(env); }
  catch (error) { return { ok: false, message: error.message }; }
  let client;
  try {
    client = await connect(connectionString);
    await client.query('BEGIN READ ONLY');
    await client.query('SELECT 1');
    await client.query('ROLLBACK');
    return { ok: true, message: 'Test database connection succeeded.' };
  } catch {
    return { ok: false, message: 'Test database connection failed. Check the test configuration.' };
  } finally {
    if (client) { try { await client.end(); } catch {} }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await checkConnection(process.env, async (connectionString) => {
    const { Client } = (await import('pg')).default;
    const client = new Client({ connectionString, connectionTimeoutMillis: 5000, query_timeout: 5000 });
    client.on('error', () => {});
    try { await client.connect(); } catch (error) {
      try { await client.end(); } catch {}
      throw error;
    }
    return client;
  });
  console.log(result.message);
  if (!result.ok) process.exitCode = 1;
}
