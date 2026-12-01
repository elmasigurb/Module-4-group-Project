import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { createReminder, deleteReceipt, getCategories, getReceipt, getReminders } from '../api';
import { formatDate, formatISK } from '../lib/format';
import { BackLink, Button, InfoRow, PaperThumbnail } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';
import type { Reminder } from '../types';

/** "Skoða kvittun" */
export default function ReceiptDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [savingReminders, setSavingReminders] = useState(false);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [reminderSaved, setReminderSaved] = useState(false);
  const loadData = useCallback(
    () =>
      Promise.all([id ? getReceipt(id) : Promise.resolve(null), getCategories(), getReminders()]),
    [id],
  );
  const { data, loading, error, reload } = usePageData(loadData);

  if (loading || error) {
    return (
      <div className="page">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const [receipt, categories, reminders] = data ?? [null, [], []];

  if (!receipt) {
    return (
      <div className="page">
        <p>Kvittun fannst ekki.</p>
        <Button to="/receipts" variant="secondary">
          Til baka í safnið
        </Button>
      </div>
    );
  }

  const receiptData = receipt;
  const remindersToCreate: Array<Pick<Reminder, 'date' | 'type'>> = [
    ...(receiptData.returnDeadline
      ? [{ date: receiptData.returnDeadline, type: 'return' as const }]
      : []),
    ...(receiptData.warrantyUntil
      ? [{ date: receiptData.warrantyUntil, type: 'warranty' as const }]
      : []),
  ].filter(
    (candidate) =>
      !reminders.some(
        (reminder) =>
          reminder.receiptId === receiptData.id &&
          reminder.date === candidate.date &&
          reminder.type === candidate.type,
      ),
  );

  async function addReminders() {
    setSavingReminders(true);
    setReminderError(null);
    try {
      await Promise.all(
        remindersToCreate.map((reminder) =>
          createReminder(receiptData.id, reminder.date, reminder.type),
        ),
      );
      setReminderSaved(true);
      reload();
    } catch (cause) {
      console.error('Failed to create receipt reminders', cause);
      setReminderError('Ekki tókst að vista áminninguna. Reyndu aftur.');
      reload();
    } finally {
      setSavingReminders(false);
    }
  }

  async function removeReceipt() {
    if (!window.confirm('Viltu eyða þessari kvittun? Það er ekki hægt að afturkalla það.')) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      // Reminders for the receipt are deleted with it (ON DELETE CASCADE)
      await deleteReceipt(receiptData.id);
      navigate('/receipts', { replace: true });
    } catch (cause) {
      console.error('Failed to delete receipt', cause);
      setDeleteError('Ekki tókst að eyða kvittuninni. Reyndu aftur.');
      setDeleting(false);
    }
  }

  return (
    <div className="page">
      <BackLink to="/receipts" title="Skoða kvittun" />

      <div className="split">
        <section className="info-card">
          <p className="info-card__title">
            {receiptData.product} · {receiptData.store}
          </p>
          <InfoRow label="Kaupdagur" value={formatDate(receiptData.purchaseDate)} />
          <InfoRow label="Upphæð" value={formatISK(receiptData.amount)} />
          <InfoRow
            label="Flokkur"
            value={
              categories.find((category) => category.id === receiptData.categoryId)?.name ??
              'Enginn'
            }
            mono={false}
          />
        </section>

        <section className="info-card">
          <p className="info-card__title">Skil og ábyrgð</p>
          <InfoRow label="Skilafrestur" value={formatDate(receiptData.returnDeadline)} />
          <InfoRow label="Ábyrgð til" value={formatDate(receiptData.warrantyUntil)} />
          <Button
            variant="secondary"
            onClick={addReminders}
            disabled={savingReminders || remindersToCreate.length === 0}
          >
            {savingReminders ? 'Vista…' : 'Bæta við áminningu'}
          </Button>
          {reminderSaved && (
            <p className="form-status" role="status">
              Áminningum hefur verið bætt við.
            </p>
          )}
          {reminderError && (
            <p className="form-status form-status__error" role="alert">
              {reminderError}
            </p>
          )}
          {remindersToCreate.length === 0 && !reminderSaved && (
            <p className="form-status">Enginn nýr skilafrestur eða ábyrgðardagur til að minna á.</p>
          )}
        </section>
      </div>

      <div className="actions">
        <div className="thumb-row">
          <PaperThumbnail src={receiptData.imageUrl} alt={`Kvittun frá ${receiptData.store}`} />
          <Button to={`/receipts/${receiptData.id}/paper`} variant="secondary">
            Opna kvittun
          </Button>
        </div>
        <Button to={`/receipts/${receiptData.id}/edit`}>Breyta upplýsingum</Button>
      </div>

      <Button
        variant="secondary"
        className="btn--danger"
        onClick={removeReceipt}
        disabled={deleting}
      >
        {deleting ? 'Eyði…' : 'Eyða kvittun'}
      </Button>
      {deleteError && (
        <p className="form-status form-status__error" role="alert">
          {deleteError}
        </p>
      )}
    </div>
  );
}
