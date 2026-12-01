import { useCallback, useState } from 'react';
import { getCategories, getReceipts } from '../api';
import { CategoryTile, ReceiptCard, SearchBox } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';

/** "Mínar kvittanir" / "Skoða safn": all receipts with search and categories */
export default function Receipts() {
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
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = receipts.filter(
    (receipt) =>
      receipt.product.toLocaleLowerCase().includes(normalizedQuery) ||
      receipt.store.toLocaleLowerCase().includes(normalizedQuery),
  );

  return (
    <div className="page">
      <h1 className="page-title">Mínar kvittanir</h1>

      <SearchBox value={query} onChange={setQuery} placeholder="Leita að vöru eða verslun" />

      <div className="grid-3">
        {categories.map((c) => (
          <CategoryTile key={c.id} to={`/categories/${c.id}`} label={c.name} />
        ))}
      </div>

      <div className="receipt-list">
        {results.map((r) => (
          <ReceiptCard key={r.id} receipt={r} />
        ))}
      </div>
      {results.length === 0 && <p className="empty-state">Engar kvittanir fundust.</p>}
    </div>
  );
}
