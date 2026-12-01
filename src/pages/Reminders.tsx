import { useCallback } from 'react';
import { getReceipts, getReminders } from '../api';
import { ReminderCard } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';

/** "Áminningar": upcoming return-deadline and warranty reminders */
export default function Reminders() {
  const loadData = useCallback(
    () => Promise.all([getReminders(), getReceipts()]),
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

  const [reminders, receipts] = data ?? [[], []];
  const sorted = [...reminders].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="page">
      <h1 className="page-title">Áminningar</h1>
      <h2 className="section-title">Næstu áminningar</h2>

      <div className="receipt-list">
        {sorted.map((reminder) => {
          const receipt = receipts.find((item) => item.id === reminder.receiptId);
          if (!receipt) return null;
          return <ReminderCard key={reminder.id} reminder={reminder} receipt={receipt} />;
        })}
      </div>
      {sorted.length === 0 && <p className="empty-state">Engar áminningar eru skráðar.</p>}
    </div>
  );
}
