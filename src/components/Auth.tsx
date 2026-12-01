import { useState, type FormEvent } from 'react';
import { signIn, signUp } from '../api';
import { Button, Field } from './ui';
import './Auth.css';

type AuthProps = {
  onLoginSuccess: () => void;
};

type Mode = 'signIn' | 'signUp';

/** Turns Supabase auth errors (English) into messages the user can read (Icelandic) */
function toIcelandic(error: unknown): string {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('invalid login credentials')) return 'Rangt netfang eða lykilorð.';
  if (message.includes('email not confirmed'))
    return 'Netfangið hefur ekki verið staðfest. Skoðaðu tölvupóstinn þinn.';
  if (message.includes('already registered'))
    return 'Það er nú þegar til aðgangur með þessu netfangi.';
  if (message.includes('password')) return 'Lykilorðið þarf að vera að minnsta kosti 6 stafir.';
  if (message.includes('rate limit')) return 'Of margar tilraunir. Bíddu aðeins og reyndu aftur.';
  if (message.includes('fetch')) return 'Ekki náðist samband. Athugaðu nettenginguna.';
  return 'Eitthvað fór úrskeiðis. Reyndu aftur.';
}

/** Sign-in and sign-up screen, shown when no one is signed in (see App.tsx) */
export default function Auth({ onLoginSuccess }: AuthProps) {
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignUp = mode === 'signUp';

  function switchMode() {
    setMode(isSignUp ? 'signIn' : 'signUp');
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      if (isSignUp) {
        const { session } = await signUp(email, password);
        if (session) {
          // Email confirmation is off in Supabase: the user is signed in right away
          onLoginSuccess();
        } else {
          setNotice(
            'Aðgangurinn er tilbúinn. Smelltu á hlekkinn í tölvupóstinum til að staðfesta hann og skráðu þig svo inn.',
          );
          setMode('signIn');
        }
      } else {
        await signIn(email, password);
        onLoginSuccess();
      }
    } catch (err) {
      setError(toIcelandic(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth">
      <form className="auth__card" onSubmit={handleSubmit}>
        <p className="app-logo">Kvitt</p>

        <div>
          <h1 className="page-title">{isSignUp ? 'Búa til aðgang' : 'Skrá inn'}</h1>
          <p className="page-subtitle">Geymdu allar kvittanirnar á einum stað</p>
        </div>

        <Field
          label="Netfang"
          type="email"
          autoComplete="email"
          placeholder="Netfangið þitt"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Lykilorð"
          type="password"
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          placeholder={isSignUp ? 'Minnst 6 stafir' : 'Lykilorðið þitt'}
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <p className="form-status" role="status" aria-live="polite">
          {error && <span className="form-status__error">{error}</span>}
          {notice}
        </p>

        <Button type="submit" disabled={loading}>
          {loading ? 'Augnablik…' : isSignUp ? 'Búa til aðgang' : 'Skrá inn'}
        </Button>

        <p className="auth__switch">
          {isSignUp ? 'Áttu nú þegar aðgang?' : 'Ertu ekki með aðgang?'}{' '}
          <button type="button" className="auth__link" onClick={switchMode}>
            {isSignUp ? 'Skrá inn' : 'Nýskrá'}
          </button>
        </p>
      </form>
    </main>
  );
}
