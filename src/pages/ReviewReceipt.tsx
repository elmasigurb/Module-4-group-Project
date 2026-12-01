import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { categories } from '../data/mockData';
import { BackLink, Button, Field, PaperThumbnail } from '../components/ui';

/** "Yfirfara og vista": the user fills in the receipt details next to the uploaded image */
export default function ReviewReceipt() {
  const navigate = useNavigate();
  const location = useLocation();
  // Cloudinary URL of the image uploaded on the scan screen (see ScanReceipt)
  const imageUrl = (location.state as { imageUrl?: string } | null)?.imageUrl ?? null;

  const [form, setForm] = useState({
    product: '',
    store: '',
    purchaseDate: new Date().toISOString().slice(0, 10),
    amount: '',
    categoryId: '',
    returnDeadline: '',
    warrantyUntil: '',
  });

  function update(key: keyof typeof form) {
    return (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm({ ...form, [key]: e.target.value });
  }

  // TODO (phase 4): save to Supabase, including imageUrl
  function save(e: FormEvent) {
    e.preventDefault();
    navigate('/receipts');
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
          value={form.purchaseDate}
          onChange={update('purchaseDate')}
        />
        <Field
          label="Upphæð (kr.)"
          inputMode="numeric"
          mono
          required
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

      <Button type="submit">Vista kvittun</Button>
    </form>
  );
}
