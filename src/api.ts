import { supabase } from './lib/supabase';
import type { Category, Receipt, Reminder } from './types';

// ==================== AUTH ====================
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw error;
  return user;
}

// ==================== STORAGE ====================
export async function uploadReceiptImage(file: File): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not logged in');

  const ext = file.name.split('.').pop();
  const filePath = `${user.id}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from('receipts').upload(filePath, file);

  if (error) throw error;
  return filePath;
}

export async function getReceiptImageUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from('receipts').createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

// ==================== CATEGORIES ====================
export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('id, name');
  if (error) throw error;
  return data;
}

export async function createCategory(name: string): Promise<Category> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not logged in');

  const { data, error } = await supabase
    .from('categories')
    .insert([{ name, user_id: user.id }])
    .select('id, name')
    .single();
  if (error) throw error;
  return data;
}

// ==================== RECEIPTS ====================
export async function getReceipts(): Promise<Receipt[]> {
  const { data, error } = await supabase
    .from('receipts')
    .select(
      'id, product, store, purchaseDate, amount, categoryId, returnDeadline, warrantyUntil, imageUrl, note',
    )
    .order('purchaseDate', { ascending: false });

  if (error) throw error;
  return data;
}

export async function getReceipt(id: string): Promise<Receipt | null> {
  const { data, error } = await supabase
    .from('receipts')
    .select(
      'id, product, store, purchaseDate, amount, categoryId, returnDeadline, warrantyUntil, imageUrl, note',
    )
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createReceipt(receipt: Omit<Receipt, 'id'>): Promise<Receipt> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not logged in');

  const { data, error } = await supabase
    .from('receipts')
    .insert({
      user_id: user.id,
      product: receipt.product,
      store: receipt.store,
      purchaseDate: receipt.purchaseDate,
      amount: receipt.amount,
      categoryId: receipt.categoryId,
      returnDeadline: receipt.returnDeadline,
      warrantyUntil: receipt.warrantyUntil,
      imageUrl: receipt.imageUrl,
      note: receipt.note ?? null,
    })
    .select(
      'id, product, store, purchaseDate, amount, categoryId, returnDeadline, warrantyUntil, imageUrl, note',
    )
    .single();
  if (error) throw error;
  return data;
}

export async function updateReceipt(
  id: string,
  updates: Partial<Omit<Receipt, 'id'>>,
): Promise<Receipt> {
  const { data, error } = await supabase
    .from('receipts')
    .update(updates)
    .eq('id', id)
    .select(
      'id, product, store, purchaseDate, amount, categoryId, returnDeadline, warrantyUntil, imageUrl, note',
    )
    .single();
  if (error) throw error;
  return data;
}

export async function deleteReceipt(id: string): Promise<void> {
  const { error } = await supabase.from('receipts').delete().eq('id', id);
  if (error) throw error;
}

// ==================== REMINDERS ====================
export async function getReminders(): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders')
    .select('id, receiptId, date, type')
    .order('date', { ascending: true });
  if (error) throw error;
  return data;
}

export async function createReminder(
  receiptId: string,
  date: string,
  type: Reminder['type'],
): Promise<Reminder> {
  const user = await getCurrentUser();
  if (!user) throw new Error('User not logged in');

  const { data, error } = await supabase
    .from('reminders')
    .insert({ user_id: user.id, receiptId, date, type })
    .select('id, receiptId, date, type')
    .single();

  if (error) throw error;
  return data;
}
