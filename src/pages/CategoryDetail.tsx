import { useCallback, useState } from 'react';
import { useParams } from 'react-router';
import { getCategories, getReceipts } from '../api';
import { BackLink, ReceiptCard, SearchBox } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';

/** "Skoða flokk": receipts in one category */
export default function CategoryDetail() {
  const { id } = useParams();
  const [query, setQuery] = useState('');
  const loadData = useCallback(
    () => Promise.all([getCategories(), getReceipts()]),
    [],
  );
  const { data, loading, error, reload } = usePageData(loadData);

  if (loading || error) {
    return (
      <div className="page">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const [categories, receipts] = data ?? [[], []];
  const category = categories.find((item) => item.id === id);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = receipts.filter(
    (receipt) =>
      receipt.categoryId === id &&
      (receipt.product.toLocaleLowerCase().includes(normalizedQuery) ||
        receipt.store.toLocaleLowerCase().includes(normalizedQuery)),
  );

  return (
    <div className="page">
      <BackLink to="/receipts" title={category?.name ?? 'Flokkur'} />

      <SearchBox value={query} onChange={setQuery} placeholder="Leita í flokknum" />

      <div className="receipt-list">
        {results.map((r) => (
          <ReceiptCard key={r.id} receipt={r} />
        ))}
      </div>
      {results.length === 0 && <p className="empty-state">Engar kvittanir í þessum flokki.</p>}
    </div>
  );
}
