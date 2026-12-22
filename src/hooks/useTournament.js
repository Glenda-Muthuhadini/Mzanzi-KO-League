import { useLeague } from '../contexts/League';
export function useTournament(id) {
  const { events } = useLeague();
  return { data: id ? events.find((t) => t.id === id) : events };
}
