import { supabase } from '../../lib/supabase';
export const authService = {
  async signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data;
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  },
};

export const receiptService = {
  async getReceipts() {
    const { data, error } = await supabase
      .from('receipts')
      .select('*, categories(name)')
      .order('date', { ascending: false });
    if (error) throw error;
    return data;
  },

  async saveReceipt(
    receiptData: {
      title: string;
      amount: number;
      category_id?: string;
      date: string;
      notes?: string;
    },
    imageFile?: File,
  ) {
    const user = await authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    let imageUrl = null;

    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;
      imageUrl = fileName;
    }

    const { data, error } = await supabase
      .from('receipts')
      .insert([
        {
          ...receiptData,
          user_id: user.id,
          image_url: imageUrl,
        },
      ])
      .select();

    if (error) throw error;
    return data;
  },

  async deleteReceipt(id: string) {
    const { error } = await supabase.from('receipts').delete().eq('id', id);
    if (error) throw error;
  },
};
