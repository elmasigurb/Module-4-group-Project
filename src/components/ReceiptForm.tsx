import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import type { Category, Receipt } from '../types';
import { BackLink, Button, Field } from './ui';

export type ReceiptFormValues = Omit<Receipt, 'id' | 'imageUrl' | 'note'>;

interface ReceiptFormProps {
  title: string;
  backTo: string;
  categories: Category[];
  /** Values to start with (empty for a new receipt) */
  initial?: Partial<ReceiptFormValues>;
  submitLabel: string;
  onSubmit: (values: ReceiptFormValues) => Promise<void>;
  /** Shown under the title, e.g. the receipt image */
  children?: ReactNode;
}

/** The receipt form, shared by "Yfirfara og vista" (new) and "Breyta kvittun" (edit) */
export default function ReceiptForm({
  title,
  backTo,
  categories,
  initial = {},
  submitLabel,
  onSubmit,
  children,
}: ReceiptFormProps) {
  const [form, setForm] = useState({
    product: initial.product ?? '',
    store: initial.store ?? '',
    purchaseDate: initial.purchaseDate ?? new Date().toISOString().slice(0, 10),
    amount: initial.amount != null ? String(initial.amount) : '',
    categoryId: initial.categoryId ?? '',
    returnDeadline: initial.returnDeadline ?? '',
    warrantyUntil: initial.warrantyUntil ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function update(key: keyof typeof form) {
    return (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [key]: e.target.value });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await onSubmit({
        product: form.product.trim(),
        store: form.store.trim(),
        purchaseDate: form.purchaseDate,
        amount: Number(form.amount),
        categoryId: form.categoryId || null,
        returnDeadline: form.returnDeadline || null,
        warrantyUntil: form.warrantyUntil || null,
      });
    } catch (cause) {
      console.error('Failed to save receipt', cause);
      setSaveError('Ekki tókst að vista kvittunina. Reyndu aftur.');
      setSaving(false);
    }
  }

  return (
    <form className="page page--narrow" onSubmit={handleSubmit}>
      <BackLink to={backTo} title={title} />
      {children}

      <Field label="Vöruheiti" required value={form.product} onChange={update('product')} />
      <Field label="Verslun" required value={form.store} onChange={update('store')} />

      <div className="grid-2">
        <Field
          label="Kaupdagur"
          type="date"
          mono
          required
          value={form.purchaseDate}
          onChange={update('purchaseDate')}
        />
        <Field
          label="Upphæð (kr.)"
          type="number"
          inputMode="numeric"
          mono
          required
          min="0"
          step="1"
          value={form.amount}
          onChange={update('amount')}
        />
      </div>

      <label className="field">
        <span className="field__label">Flokkur</span>
        <select className="field__input" value={form.categoryId} onChange={update('categoryId')}>
          <option value="">Enginn flokkur</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <div className="grid-2">
        <Field
          label="Skilafrestur"
          type="date"
          mono
          value={form.returnDeadline}
          onChange={update('returnDeadline')}
        />
        <Field
          label="Ábyrgð til"
          type="date"
          mono
          value={form.warrantyUntil}
          onChange={update('warrantyUntil')}
        />
      </div>

      {saveError && (
        <p className="form-status form-status__error" role="alert">
          {saveError}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? 'Vista…' : submitLabel}
      </Button>
    </form>
  );
}
