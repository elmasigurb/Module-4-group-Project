import { useCallback, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { createCategory, getCategories, getCurrentUser, signOut } from '../api';
import { Button, CategoryTile, Field } from '../components/ui';
import PageStatus from '../components/PageStatus';
import usePageData from '../hooks/usePageData';

/** "Mínar upplýsingar": user details and categories */
export default function Profile() {
  const loadData = useCallback(
    () => Promise.all([getCategories(), getCurrentUser()]),
    [],
  );
  const { data, loading, error, reload } = usePageData(loadData);
  const [categoryName, setCategoryName] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  // App.tsx listens for sign-out and shows the sign-in screen
  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch (cause) {
      console.error('Failed to sign out', cause);
      setSigningOut(false);
    }
  }

  if (loading || error) {
    return (
      <div className="page page--narrow">
        <PageStatus loading={loading} error={error} onRetry={reload} />
      </div>
    );
  }

  const [categories, user] = data ?? [[], null];

  async function addCategory(event: FormEvent) {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) return;

    setSavingCategory(true);
    setCategoryError(null);
    try {
      await createCategory(name);
      setCategoryName('');
      reload();
    } catch (cause) {
      console.error('Failed to create category', cause);
      setCategoryError('Ekki tókst að bæta við flokknum. Reyndu aftur.');
    } finally {
      setSavingCategory(false);
    }
  }

  return (
    <div className="page page--narrow">
      <h1 className="page-title">Mínar upplýsingar</h1>

      <Field
        label="Netfang"
        size="compact"
        type="email"
        value={user?.email ?? ''}
        readOnly
      />

      <h2 className="section-title">Mínir flokkar</h2>
      <form className="stack" onSubmit={addCategory}>
        <Field
          label="Nýr flokkur"
          size="compact"
          placeholder="Heiti flokks"
          value={categoryName}
          onChange={(event) => setCategoryName(event.target.value)}
          required
        />
        {categoryError && (
          <p className="form-status form-status__error" role="alert">
            {categoryError}
          </p>
        )}
        <Button type="submit" variant="secondary" disabled={savingCategory}>
          {savingCategory ? 'Vista…' : 'Bæta við flokki'}
        </Button>
      </form>
      <div className="grid-2">
        {categories.map((c) => (
          <CategoryTile key={c.id} to={`/categories/${c.id}`} label={c.name} />
        ))}
      </div>

      <Button variant="secondary" onClick={handleSignOut} disabled={signingOut}>
        {signingOut ? 'Skrái út…' : 'Skrá út'}
      </Button>
    </div>
  );
}
