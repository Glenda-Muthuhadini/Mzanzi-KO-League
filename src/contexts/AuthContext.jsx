import { createContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      setLoading(false);
      if (event === 'PASSWORD_RECOVERY' && location.pathname !== '/reset-password')
        location.replace('/reset-password');
    });
    return () => subscription.unsubscribe();
  }, []);
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
  return (
    <AuthContext.Provider value={{ session, user: session?.user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
