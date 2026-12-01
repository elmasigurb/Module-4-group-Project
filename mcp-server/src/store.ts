import { createClient } from '@supabase/supabase-js';
import type { Receipt, Reminder } from '../../src/types/index.js';

export interface ReceiptStore {
  listReceipts(limit: number, offset: number): Promise<Receipt[]>;
  getReceipt(id: string): Promise<Receipt | null>;
  listReminders(from: string, until: string, limit: number, offset: number): Promise<Reminder[]>;
}

export function createSupabaseStore(
  env: NodeJS.ProcessEnv,
  fetcher: typeof fetch = fetch,
): ReceiptStore {
  const url = env.KVITT_SUPABASE_URL;
  const key = env.KVITT_SUPABASE_ANON_KEY;
  const token = env.KVITT_USER_ACCESS_TOKEN;
  if (!url || !key || !token) {
    throw new Error('Set KVITT_SUPABASE_URL, KVITT_SUPABASE_ANON_KEY and KVITT_USER_ACCESS_TOKEN.');
  }
  if (new URL(url).protocol !== 'https:') throw new Error('Supabase URL must use HTTPS.');
  // Only a publishable/anon project key is allowed; never use a service-role key.
  if (!key.startsWith('sb_publishable_')) {
    let role: unknown;
    try {
      role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role;
    } catch {
      throw new Error('Use a Supabase publishable or anon key.');
    }
    if (role !== 'anon') throw new Error('Use a Supabase publishable or anon key.');
  }
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: (input, init) => fetcher(input, { ...init, signal: AbortSignal.timeout(15_000) }),
    },
  });
  async function userId() {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user)
      throw new Error(
        'Authentication failed. Replace KVITT_USER_ACCESS_TOKEN with a current user access token and restart.',
      );
    return data.user.id;
  }
  const receiptFields =
    'id,product,store,purchaseDate,amount,categoryId,returnDeadline,warrantyUntil,imageUrl,note';
  return {
    async listReceipts(limit, offset) {
      const { data, error } = await client
        .from('receipts')
        .select(receiptFields)
        .eq('user_id', await userId())
        .order('purchaseDate', { ascending: false })
        .order('id')
        .range(offset, offset + limit - 1);
      if (error)
        throw new Error('Could not read receipts. Check the table schema and SELECT RLS policy.');
      return (data ?? []) as Receipt[];
    },
    async getReceipt(id) {
      const { data, error } = await client
        .from('receipts')
        .select(receiptFields)
        .eq('user_id', await userId())
        .eq('id', id)
        .maybeSingle();
      if (error)
        throw new Error('Could not read receipt. Check the table schema and SELECT RLS policy.');
      return data as Receipt | null;
    },
    async listReminders(from, until, limit, offset) {
      const { data, error } = await client
        .from('reminders')
        .select('id,receiptId,date,type')
        .eq('user_id', await userId())
        .gte('date', from)
        .lte('date', until)
        .order('date')
        .order('id')
        .range(offset, offset + limit - 1);
      if (error)
        throw new Error('Could not read reminders. Check the table schema and SELECT RLS policy.');
      return (data ?? []) as Reminder[];
    },
  };
}

export function createDemoStore(): ReceiptStore {
  const receipt: Receipt = {
    id: 'demo-receipt',
    product: 'Borvél',
    store: 'BYKO',
    purchaseDate: '2026-11-01',
    amount: 34490,
    categoryId: null,
    returnDeadline: '2026-12-01',
    warrantyUntil: '2028-11-01',
    imageUrl: null,
  };
  const reminder: Reminder = {
    id: 'demo-reminder',
    receiptId: receipt.id,
    date: '2026-11-28',
    type: 'return',
  };
  return {
    async listReceipts(limit, offset) {
      return [receipt].slice(offset, offset + limit);
    },
    async getReceipt(id) {
      return id === receipt.id ? receipt : null;
    },
    async listReminders(from, until, limit, offset) {
      return [reminder]
        .filter((item) => item.date >= from && item.date <= until)
        .slice(offset, offset + limit);
    },
  };
}
