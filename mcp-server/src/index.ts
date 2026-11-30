import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';
import { createDemoStore, createSupabaseStore } from './store.js';

try {
  const demo = process.argv.includes('--demo');
  const store = demo ? createDemoStore() : createSupabaseStore(process.env);
  await createServer(store, demo).connect(new StdioServerTransport());
} catch {
  console.error(
    'Kvitt MCP startup failed. Check the server environment (HTTPS Supabase URL, publishable/anon key and user access token), or use --demo.',
  );
  process.exitCode = 1;
}
