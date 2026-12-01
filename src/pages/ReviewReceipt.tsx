import { useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { createReceipt, getCategories } from '../api';
import { PaperThumbnail } from '../components/ui';
import PageStatus from '../components/PageStatus';
import ReceiptForm, { type ReceiptFormValues } from '../components/ReceiptForm';
import usePageData from '../hooks/usePageData';

/** "Yfirfara og vista": the user fills in the receipt details next to the uploaded image */
export default function ReviewReceipt() {
  const navigate = useNavigate();
  const location = useLocation();
  // Cloudinary URL of the image uploaded on the scan screen (see ScanReceipt)
  const imageUrl = (location.state as { imageUrl?: string } | null)?.imageUrl ?? null;
  const loadCategories = useCallback(() => getCategories(), []);
  const { data: categories, loading, error, reload } = usePageData(loadCategories);

  async function save(values: ReceiptFormValues) {
    await createReceipt({ ...values, imageUrl });
    navigate('/receipts');
  }

  if (loading || error) {
    return (
      <div className="page page--narrow">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  return (
    <ReceiptForm
      title="Yfirfara og vista"
      backTo="/scan"
      categories={categories ?? []}
      submitLabel="Vista kvittun"
      onSubmit={save}
    >
      <div className="thumb-row">
        <PaperThumbnail src={imageUrl} />
        <Link to="/scan" className="link-muted">
          Skipta um mynd
        </Link>
      </div>
    </ReceiptForm>
  );
}
