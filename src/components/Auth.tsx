import React, { useState } from 'react';
import { signIn, signUp } from '../api';

type AuthProps = {
  onLoginSuccess: () => void;
};

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await signUp(email, password);
      alert('Skoðaðu tölvupóstinn þinn til að staðfesta aðganginn!');
    } catch (error: unknown) {
      setErrorMsg(error instanceof Error ? error.message : 'Villa kom upp.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await signIn(email, password);
      onLoginSuccess();
    } catch (error: unknown) {
      setErrorMsg(error instanceof Error ? error.message : 'Villa kom upp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Velkomin í Kvitt</h2>
      {errorMsg && <p className="error">{errorMsg}</p>}
      <form>
        <input
          type="email"
          placeholder="Netfang"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Lykilorð"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button onClick={handleSignIn} disabled={loading}>
          Skrá inn
        </button>
        <button onClick={handleSignUp} disabled={loading}>
          Nýskrá
        </button>
      </form>
    </div>
  );
}
