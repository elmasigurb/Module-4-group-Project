import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { createReceipt, getCategories } from '../api';
import { BackLink, Button, Field, PaperThumbnail } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';

/** "Yfirfara og vista": the user fills in the receipt details next to the uploaded image */
export default function ReviewReceipt() {
  const navigate = useNavigate();
  const location = useLocation();
  // Cloudinary URL of the image uploaded on the scan screen (see ScanReceipt)
  const imageUrl = (location.state as { imageUrl?: string } | null)?.imageUrl ?? null;
  const loadCategories = useCallback(() => getCategories(), []);
  const { data: categories, loading, error, reload } = usePageData(loadCategories);

  const [form, setForm] = useState({
    product: '',
    store: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    amount: '',
    categoryId: '',
    returnDeadline: '',
    warrantyUntil: '',
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function update(key: keyof typeof form) {
    return (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [key]: e.target.value });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      await createReceipt({
        product: form.product.trim(),
        store: form.store.trim(),
        purchaseDate: form.purchaseDate,
        amount: Number(form.amount),
        categoryId: form.categoryId || null,
        returnDeadline: form.returnDeadline || null,
        warrantyUntil: form.warrantyUntil || null,
        imageUrl,
      });
      navigate('/receipts');
    } catch (cause) {
      console.error('Failed to save receipt', cause);
      setSaveError('Ekki tókst að vista kvittunina. Reyndu aftur.');
    } finally {
      setSaving(false);
    }
  }

  if (loading || error) {
    return (
      <div className="page page--narrow">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  return (
    <form className="page page--narrow" onSubmit={save}>
      <BackLink to="/scan" title="Yfirfara og vista" />
      <div className="thumb-row">
        <PaperThumbnail src={imageUrl} />
        <Link to="/scan" className="link-muted">
          Skipta um mynd
        </Link>
      </div>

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
          {(categories ?? []).map((c) => (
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
        {saving ? 'Vista…' : 'Vista kvittun'}
      </Button>
    </form>
  );
}
