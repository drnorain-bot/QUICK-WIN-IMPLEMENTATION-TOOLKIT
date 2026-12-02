// Local command only: never deploy as an HTTP endpoint.
export async function checkConnection(env, connect) {
  if (env.QUICKWIN_ENV !== 'development' && env.QUICKWIN_ENV !== 'test') {
    return { ok: false, message: 'Select the development or test environment.' };
  }
  if (!env.QUICKWIN_TEST_DATABASE_URL) {
    return { ok: false, message: 'Test database configuration is missing.' };
  }
  let client;
  try {
    client = await connect(env.QUICKWIN_TEST_DATABASE_URL);
    await client.query('SELECT 1');
    return { ok: true, message: 'Test database connection succeeded.' };
  } catch {
    return { ok: false, message: 'Test database connection failed. Check the test configuration.' };
  } finally {
    if (client) { try { await client.end(); } catch { /* no secrets or diagnostic details */ } }
  }
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) {
  const { Client } = (await import('pg')).default;
  const result = await checkConnection(process.env, async (connectionString) => {
    const client = new Client({ connectionString, connectionTimeoutMillis: 5000 });
    try { await client.connect(); } catch (error) {
      try { await client.end(); } catch {}
      throw error;
    }
    return client;
  });
  console.log(result.message);
  if (!result.ok) process.exitCode = 1;
}
