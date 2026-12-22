import { createContext, useEffect, useState, useContext, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import { supabase, configurationMessage, supabaseConfigurationError } from '../lib/supabase';
import { mapLeague } from '../services/tournamentService';
import LoadingSpinner from '../components/ui/LoadingSpinner';
const League = createContext(null);
export const useLeague = () => useContext(League);
export function LeagueProvider({ children }) {
  const auth = useContext(AuthContext);
  if (auth.loading) return <LoadingSpinner />;
  if (!supabase)
    return (
      <p role="alert" className="container page-section">
        {supabaseConfigurationError || configurationMessage}
      </p>
    );
  return (
    <Session key={auth.user?.id || 'guest'} auth={auth}>
      {children}
    </Session>
  );
}
function Session({ auth, children }) {
  const [data, setData] = useState(null),
    [error, setError] = useState('');
  const { pathname } = useLocation();
  const pending = useRef(false),
    version = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++version.current;
    try {
      const { data, error } = await supabase.rpc('league_snapshot');
      if (error) throw error;
      if (request === version.current) {
        setData(mapLeague(data));
        setError('');
      }
    } catch (err) {
      if (request === version.current) setError(err.message);
    }
  }, []);
  useEffect(() => {
    refresh();
    const poll = () => {
      if (!document.hidden) refresh();
    };
    const timer = setInterval(poll, 30000);
    window.addEventListener('focus', poll);
    return () => {
      version.current++;
      clearInterval(timer);
      window.removeEventListener('focus', poll);
    };
  }, [refresh, pathname]);
  async function commit(op, args) {
    if (pending.current) return false;
    pending.current = true;
    try {
      let result;
      if (op === 'settings') result = await supabase.rpc('save_settings', { content: args });
      else if (op === 'profile') result = await supabase.rpc('save_profile', args);
      else result = await supabase.rpc('league_action', { op, args });
      const { error } = result;
      if (error) throw error;
      await refresh();
      return true;
    } catch (err) {
      alert(
        err.code === '23505'
          ? 'Already recorded. Check your entry, report or transaction reference.'
          : err.message
      );
      await refresh();
      return false;
    } finally {
      pending.current = false;
    }
  }
  if (error)
    return (
      <div className="container page-section">
        <p role="alert">Could not refresh league data. {error}</p>
        <button className="button button-primary" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  if (!data) return <LoadingSpinner />;
  return (
    <AuthContext.Provider
      value={{ ...auth, isAdmin: data.admin, dashboard: data.admin ? '/admin' : '/dashboard' }}
    >
      <League.Provider value={{ ...data, commit }}>{children}</League.Provider>
    </AuthContext.Provider>
  );
}
