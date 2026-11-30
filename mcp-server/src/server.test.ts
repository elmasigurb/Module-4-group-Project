import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';
import { createServer } from './server.js';
import { createDemoStore, createSupabaseStore } from './store.js';

async function connect(store = createDemoStore()) {
  const server = createServer(store, true);
  const client = new Client({ name: 'kvitt-test', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  await client.connect(clientTransport);
  return client;
}

test('MCP handshake exposes only three read-only tools; pagination and private/missing IDs work', async () => {
  const client = await connect();
  try {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((tool) => tool.name).sort(), [
      'get_receipt',
      'list_receipts',
      'list_reminders',
    ]);
    assert.ok(
      tools.every((tool) => tool.annotations?.readOnlyHint && !tool.annotations?.destructiveHint),
    );
    const result = await client.callTool({ name: 'list_receipts', arguments: {} });
    assert.match(JSON.stringify(result), /Borvél/);
    const empty = await client.callTool({ name: 'list_receipts', arguments: { offset: 1 } });
    assert.match(JSON.stringify(empty), /\[\]/);
    const missing = await client.callTool({
      name: 'get_receipt',
      arguments: { id: 'someone-elses-receipt' },
    });
    assert.match(JSON.stringify(missing), /null/);
    const invalid = await client.callTool({ name: 'list_receipts', arguments: { limit: 101 } });
    assert.equal(invalid.isError, true);
  } finally {
    await client.close();
  }
});

test('reminders use inclusive valid date ranges and reject impossible or reversed dates', async () => {
  const client = await connect();
  try {
    const match = await client.callTool({
      name: 'list_reminders',
      arguments: { from: '2026-11-28', until: '2026-11-28' },
    });
    assert.match(JSON.stringify(match), /demo-reminder/);
    for (const [from, until] of [
      ['2026-02-30', '2026-12-01'],
      ['2026-12-01', '2026-11-01'],
    ]) {
      const result = await client.callTool({ name: 'list_reminders', arguments: { from, until } });
      assert.equal(result.isError, true);
    }
  } finally {
    await client.close();
  }
});

test('upstream errors cannot leak credentials through tools', async () => {
  const client = await connect({
    ...createDemoStore(),
    async listReceipts() {
      throw new Error('SECRET-TOKEN');
    },
  });
  try {
    const result = await client.callTool({ name: 'list_receipts', arguments: {} });
    assert.equal(result.isError, true);
    assert.doesNotMatch(JSON.stringify(result), /SECRET-TOKEN/);
  } finally {
    await client.close();
  }
});

const env = {
  KVITT_SUPABASE_URL: 'https://example.supabase.co',
  KVITT_SUPABASE_ANON_KEY: 'sb_publishable_test',
  KVITT_USER_ACCESS_TOKEN: 'test-user-token',
};

test('Supabase reads authenticate and filter by verified user; only GET requests are made', async () => {
  const requests: URL[] = [];
  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.equal(init?.method ?? 'GET', 'GET');
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer test-user-token');
    requests.push(url);
    if (url.pathname === '/auth/v1/user') return Response.json({ id: 'user-a' });
    assert.equal(url.searchParams.get('user_id'), 'eq.user-a');
    assert.ok(!url.searchParams.get('select')?.includes('*'));
    return Response.json([]);
  };
  const store = createSupabaseStore(env, fetcher);
  await store.listReceipts(10, 20);
  await store.getReceipt('private-id');
  await store.listReminders('2026-11-01', '2026-12-01', 10, 0);
  assert.equal(requests.filter((url) => url.pathname === '/auth/v1/user').length, 3);
  const receipts = requests.find((url) => url.pathname === '/rest/v1/receipts')!;
  assert.equal(receipts.searchParams.get('offset'), '20');
  assert.equal(receipts.searchParams.get('limit'), '10');
  const reminders = requests.find((url) => url.pathname === '/rest/v1/reminders')!;
  assert.deepEqual(reminders.searchParams.getAll('date'), ['gte.2026-11-01', 'lte.2026-12-01']);
});

test('expired user token fails before any database request', async () => {
  let calls = 0;
  const store = createSupabaseStore(env, async () => {
    calls++;
    return Response.json({ message: 'invalid JWT' }, { status: 401 });
  });
  await assert.rejects(store.listReceipts(20, 0), /Authentication failed/);
  assert.equal(calls, 1);
});

test('missing configuration, service role keys and insecure URLs are rejected', () => {
  assert.throws(() => createSupabaseStore({}), /Set KVITT/);
  assert.throws(
    () => createSupabaseStore({ ...env, KVITT_SUPABASE_URL: 'http://example.com' }),
    /HTTPS/,
  );
  const serviceKey = `header.${Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url')}.signature`;
  for (const key of ['sb_secret_test', serviceKey]) {
    assert.throws(
      () => createSupabaseStore({ ...env, KVITT_SUPABASE_ANON_KEY: key }),
      /publishable or anon/,
    );
  }
});

test('compiled entry point communicates over real stdio without credentials in demo mode', async () => {
  const client = new Client({ name: 'stdio-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('./index.js', import.meta.url)), '--demo'],
  });
  try {
    await client.connect(transport);
    const result = await client.callTool({ name: 'list_receipts', arguments: {} });
    assert.match(JSON.stringify(result), /demo-receipt/);
  } finally {
    await client.close();
  }
});
