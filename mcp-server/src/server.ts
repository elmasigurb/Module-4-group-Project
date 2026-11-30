import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { ReceiptStore } from './store.js';

export function createServer(store: ReceiptStore, demo = false) {
  const server = new McpServer({ name: 'kvitt-mcp', version: '1.0.0' });
  const annotations = {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: !demo,
  };
  const pagination = {
    limit: z.number().int().min(1).max(100).default(20),
    offset: z.number().int().min(0).max(100_000).default(0),
  };
  const date = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    }, 'Use a valid calendar date (YYYY-MM-DD).');
  async function respond(operation: () => Promise<unknown>) {
    try {
      const data = await operation();
      return {
        content: [
          { type: 'text' as const, text: JSON.stringify({ mode: demo ? 'demo' : 'live', data }) },
        ],
      };
    } catch {
      // Never return upstream errors, credentials or user-controlled error text to the client.
      return {
        isError: true,
        content: [
          {
            type: 'text' as const,
            text: 'Unable to read Kvitt data. Check the user token, Supabase configuration and SELECT RLS policies, then restart if the token changed.',
          },
        ],
      };
    }
  }
  server.registerTool(
    'list_receipts',
    {
      description:
        'Read a page of your Kvitt receipts, newest purchases first. Amounts are ISK. Use offset to request the next page.',
      inputSchema: pagination,
      annotations,
    },
    ({ limit, offset }) => respond(() => store.listReceipts(limit, offset)),
  );
  server.registerTool(
    'get_receipt',
    {
      description:
        'Read one of your Kvitt receipts by ID. Returns null if missing or not accessible.',
      inputSchema: { id: z.string().trim().min(1).max(128) },
      annotations,
    },
    ({ id }) => respond(() => store.getReceipt(id)),
  );
  server.registerTool(
    'list_reminders',
    {
      description:
        'Read your saved return/warranty reminders in an inclusive date range. Does not generate or schedule reminders.',
      inputSchema: { from: date, until: date, ...pagination },
      annotations,
    },
    ({ from, until, limit, offset }) =>
      respond(async () => {
        if (from > until) throw new Error('Invalid date range.');
        return store.listReminders(from, until, limit, offset);
      }),
  );
  return server;
}
