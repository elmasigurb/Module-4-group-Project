import { supabase } from '../../lib/supabase';
import { receiptService } from './supabaseService';

export async function fetchUserReceipts() {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createNewReceipt(receiptData: any) {
  return await receiptService.saveReceipt(receiptData);
}

export async function removeReceipt(id: string) {
  return await receiptService.deleteReceipt(id);
}
