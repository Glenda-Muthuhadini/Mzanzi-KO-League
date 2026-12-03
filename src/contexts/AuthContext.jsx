import { createContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    let receivedAuthEvent = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      receivedAuthEvent = true;
      if (active) { setSession(next); setLoading(false); setError(''); }
    });
    supabase.auth.getSession().then(({ data, error: authError }) => {
      if (!active || receivedAuthEvent) return;
      setSession(data.session);
      setError(authError?.message || '');
      setLoading(false);
    }).catch(() => {
      if (active && !receivedAuthEvent) { setError('Unable to restore your session. Please sign in again.'); setLoading(false); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  const user = session?.user ?? null;
  // UI hint only. Database policies and Edge Functions must enforce trusted roles.
  const isAdmin = user?.app_metadata?.role === 'admin';
  async function signOut() {
    if (!supabase) return;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;
  }
  return <AuthContext.Provider value={{ user, session, loading, error, isAdmin, signOut }}>{children}</AuthContext.Provider>;
}
