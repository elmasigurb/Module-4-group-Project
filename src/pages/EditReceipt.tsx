import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import { getCategories, getReceipt, updateReceipt } from '../api';
import { Button, PaperThumbnail } from '../components/ui';
import PageStatus from '../components/PageStatus';
import ReceiptForm, { type ReceiptFormValues } from '../components/ReceiptForm';
import usePageData from '../hooks/usePageData';

/** "Breyta kvittun": edit an existing receipt (opened from "Breyta upplýsingum") */
export default function EditReceipt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const loadData = useCallback(
    () => Promise.all([id ? getReceipt(id) : Promise.resolve(null), getCategories()]),
    [id],
  );
  const { data, loading, error, reload } = usePageData(loadData);

  if (loading || error) {
    return (
      <div className="page page--narrow">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const [receipt, categories] = data ?? [null, []];

  if (!receipt) {
    return (
      <div className="page page--narrow">
        <p>Kvittun fannst ekki.</p>
        <Button to="/receipts" variant="secondary">
          Til baka í safnið
        </Button>
      </div>
    );
  }

  const receiptId = receipt.id;
  async function save(values: ReceiptFormValues) {
    await updateReceipt(receiptId, values);
    navigate(`/receipts/${receiptId}`);
  }

  return (
    <ReceiptForm
      title="Breyta kvittun"
      backTo={`/receipts/${receipt.id}`}
      categories={categories}
      initial={receipt}
      submitLabel="Vista breytingar"
      onSubmit={save}
    >
      {receipt.imageUrl && (
        <div className="thumb-row">
          <PaperThumbnail src={receipt.imageUrl} alt={`Kvittun frá ${receipt.store}`} />
        </div>
      )}
    </ReceiptForm>
  );
}
