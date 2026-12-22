import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import Button from '../components/ui/Button';

export default function ConfirmEmail() {
  const { user, dashboard } = useAuth();
  const { state } = useLocation();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState('');
  if (user) return <Navigate to={dashboard} replace />;
  async function resend(e) {
    e.preventDefault();
    if (busy) return;
    const email = e.currentTarget.email.value.trim();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: location.origin + '/dashboard' },
      });
      if (error) throw error;
      setMessage('Check your inbox and spam folder for the latest confirmation link.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container page-section auth-layout">
      <header className="ko-banner">
        <p className="eyebrow">LEAGUE ACCOUNT</p>
        <h1>
          Check your inbox<span className="lime">.</span>
        </h1>
        Open the link in your confirmation email to activate your account.
      </header>
      <form className="panel auth-form" onSubmit={resend}>
        <h2>Need another link?</h2>
        <label>
          Email address
          <input type="email" autoComplete="email" name="email" defaultValue={state?.email} required />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {message && (
          <p className="lime" role="status">
            {message}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          Resend confirmation
        </Button>
        <Button variant="secondary" to="/login">
          Back to login
        </Button>
      </form>
    </section>
  );
}
