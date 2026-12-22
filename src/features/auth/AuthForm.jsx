import { useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/ui/Button';

function PasswordField({ label, name, login = false }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="password-control">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          name={name}
          required
          minLength={login ? undefined : 8}
          autoComplete={login ? 'current-password' : 'new-password'}
        />
        <button
          type="button"
          aria-label={`${visible ? 'Hide' : 'Show'} ${
            name === 'confirm' ? 'password confirmation' : label.toLowerCase()
          }`}
          aria-controls={id}
          onClick={() => setVisible(!visible)}
        >
          <Icon size={19} aria-hidden="true" />
        </button>
      </div>
      {name === 'confirm' && <small>Use at least eight characters.</small>}
    </div>
  );
}

export default function AuthForm({ register = false, mode = register ? 'register' : 'login' }) {
  const { user, dashboard } = useAuth();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [message, setMessage] = useState('');
  const { state } = useLocation();
  const navigate = useNavigate();
  const requested = state?.from;
  const destination =
    requested !== '/dashboard' && /^\/(dashboard|payment|matches|admin)(\/|$)/.test(requested)
      ? requested
      : dashboard;
  const reset = mode === 'reset',
    forgot = mode === 'forgot',
    login = mode === 'login';
  if (user && !reset) return <Navigate to={destination} replace />;
  const title = {
    register: 'Create account',
    login: 'Log in',
    forgot: 'Forgot password?',
    reset: 'Set password',
  }[mode];
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const { email, password, confirm } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if ((register || reset) && password !== confirm) throw Error('The passwords must match.');
      const auth = supabase.auth;
      const { error } = forgot
        ? await auth.resetPasswordForEmail(email.trim(), {
            redirectTo: location.origin + '/reset-password',
          })
        : reset
        ? await auth.updateUser({ password })
        : register
        ? await auth.signUp({
            email: email.trim(),
            password,
            options: { emailRedirectTo: location.origin + '/dashboard' },
          })
        : await auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      if (reset) setMessage('Password updated.');
      if (forgot) setMessage('If that email has an account, check your inbox for a reset link.');
      if (register) navigate('/confirm-email', { state: { email: email.trim() } });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container page-section auth-layout">
      <header className="ko-banner">
        <p className="eyebrow">MZANZI KO LEAGUE</p>
        <h1>
          {login ? 'Welcome back' : register ? 'Join the league' : 'Account recovery'}
          <span className="lime">.</span>
        </h1>
        {register
          ? 'Set up your profile after confirming your email.'
          : login
          ? 'Track your entries, fixtures and results.'
          : 'Use the email associated with your player account.'}
      </header>
      <form className="panel auth-form" onSubmit={submit}>
        <h2>{title}</h2>
        {reset && !user ? (
          <p>
            Open the reset link in your email or <Link to="/forgot-password">request a new link</Link>.
          </p>
        ) : (
          <>
            {!reset && (
              <label>
                Email address
                <input type="email" name="email" autoComplete="email" required />
              </label>
            )}
            {!forgot && (
              <PasswordField label={reset ? 'New password' : 'Password'} name="password" login={login} />
            )}
            {(register || reset) && <PasswordField label="Confirm password" name="confirm" />}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="lime">
                {message}
              </p>
            )}
            {reset && message ? (
              <Button to={dashboard}>Go to dashboard</Button>
            ) : (
              <Button type="submit" disabled={busy}>
                {busy ? 'Please wait…' : forgot ? 'Send reset link' : title}
                <ArrowUpRight size={17} />
              </Button>
            )}
          </>
        )}
        {login && (
          <>
            <Link to="/forgot-password">Forgot password?</Link>
            <Link to="/confirm-email">Resend confirmation</Link>
          </>
        )}
        <Link to={login ? '/register' : '/login'} state={state}>
          {login ? 'Create an account' : 'Back to login'}
        </Link>
      </form>
    </section>
  );
}
