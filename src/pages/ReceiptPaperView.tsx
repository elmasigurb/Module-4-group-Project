import { useCallback } from 'react';
import { useParams } from 'react-router';
import { getReceipt } from '../api';
import { formatDate, formatISK } from '../lib/format';
import { receiptImageUrl } from '../lib/cloudinary';
import { Button } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';
import './ReceiptPaperView.css';

/** "Kvittun · Pappírsforskoðun": shows the receipt as it looks on paper */
export default function ReceiptPaperView() {
  const { id } = useParams();
  const loadReceipt = useCallback(
    () => (id ? getReceipt(id) : Promise.resolve(null)),
    [id],
  );
  const { data: receipt, loading, error, reload } = usePageData(loadReceipt);

  if (loading || error) {
    return (
      <div className="paper-view">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  return (
    <div className="paper-view">
      <div className="paper mono">
        {!receipt && <p>Kvittun fannst ekki.</p>}

        {receipt?.imageUrl && (
          <img
            src={receiptImageUrl(receipt.imageUrl, 'full')}
            alt={`Kvittun frá ${receipt.store}`}
          />
        )}

        {receipt && !receipt.imageUrl && (
          <>
            <p className="paper__store">{receipt.store}</p>
            <p className="paper__date">{formatDate(receipt.purchaseDate)}</p>
            <div className="paper__row">
              <span>{receipt.product}</span>
              <span>{formatISK(receipt.amount)}</span>
            </div>
            <div className="paper__total">
              <span>Upphæð</span>
              <strong>{formatISK(receipt.amount)}</strong>
            </div>
          </>
        )}
      </div>

      <Button to={receipt ? `/receipts/${receipt.id}` : '/receipts'} variant="secondary">
        Loka kvittun
      </Button>
    </div>
  );
}
