import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import ConfigurationNotice from '../../components/ui/ConfigurationNotice';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
export default function AuthForm({ register = false }) {
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const requested = location.state?.from;
  const destination = typeof requested === 'string' && requested.startsWith('/') && !requested.startsWith('//') && !['/login', '/register'].includes(requested) ? requested : '/dashboard';
  if (loading) return <LoadingSpinner />;
  if (user) return <Navigate to={destination} replace />;
  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const credentials = { email: String(form.get('email')).trim(), password: String(form.get('password')) };
    try {
      const { data, error: authError } = register ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
      if (authError) throw authError;
      if (data.session) navigate(destination, { replace: true });
      else setMessage('Check your email to confirm your account, then return to log in.');
    } catch (failure) { setError(failure.message || 'Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  }
  return <section className="container page-section auth-layout"><div><p className="eyebrow">WELCOME TO THE LEAGUE</p><h1>{register ? <>Your game.<br /><span className="lime">Your account.</span></> : <>Back for<br /><span className="lime">more?</span></>}</h1><p className="page-intro">{register ? 'Take the first step toward your next competition.' : 'Log in to your Mzanzi KO League player account.'}</p><ConfigurationNotice /></div><form className="panel auth-form" onSubmit={handleSubmit}><h2>{register ? 'Create an account' : 'Player login'}</h2><label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required disabled={!supabase || busy} /></label><label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} required disabled={!supabase || busy} /></label>{register && <p className="small muted">Use at least 8 characters. Registering does not reserve a tournament place.</p>}{error && <p role="alert" className="error">{error}</p>}{message && <p role="status" className="success">{message}</p>}<Button type="submit" disabled={!supabase || busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}<ArrowUpRight size={17} /></Button><p className="small muted">{register ? 'Already a player?' : 'New to the league?'} <Link to={register ? '/login' : '/register'} state={location.state}>{register ? 'Log in' : 'Create an account'}</Link></p></form></section>;
}
