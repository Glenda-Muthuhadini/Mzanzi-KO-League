import { useEffect, useState } from 'react';
import { getTournament, getTournaments } from '../services/tournamentService';
export function useTournament(id) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    setState({ data: null, loading: true, error: '' });
    (id ? getTournament(id) : getTournaments()).then(data => {
      if (active) setState({ data, loading: false, error: '' });
    }).catch(() => { if (active) setState({ data: null, loading: false, error: 'Unable to load tournaments. Please reload and try again.' }); });
    return () => { active = false; };
  }, [id]);
  return state;
}
