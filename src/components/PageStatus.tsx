import { Button } from './ui';

interface PageStatusProps {
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export default function PageStatus({ loading, error, onRetry }: PageStatusProps) {
  if (loading) {
    return <p role="status">Hleður…</p>;
  }

  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <Button variant="secondary" onClick={onRetry}>
          Reyna aftur
        </Button>
      </div>
    );
  }

  return null;
}
