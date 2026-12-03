import { useParams } from 'react-router-dom';
import { useTournament } from '../hooks/useTournament';
import Bracket from '../components/tournament/Bracket';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import StatusBadge from '../components/ui/StatusBadge';
import NotFound from './NotFound';
export default function TournamentDetails() {
  const { id } = useParams();
  const { data: t, loading, error } = useTournament(id);
  if (loading) return <LoadingSpinner />;
  if (error) return <p className="container error" role="alert">{error}</p>;
  if (!t) return <NotFound />;
  return <section className="container page-section"><StatusBadge tone="lime">Demo tournament · Registration unavailable</StatusBadge><h1>{t.name}</h1><p className="page-intro">A sample knockout competition for the Mzanzi KO League community. Dates and supported platforms will be confirmed before real registration opens.</p><div className="detail-stats"><div className="panel"><span>Entry fee</span><strong>R{t.fee}</strong></div><div className="panel"><span>Capacity</span><strong>{t.capacity} players</strong></div><div className="panel"><span>First-place prize</span><strong>R{t.prize}</strong></div></div><aside className="notice"><p>This is demo data. No places are reserved and no payments are accepted. Only administrator-approved entries will count toward capacity in a future phase.</p></aside><div className="page-actions"><Button disabled>Registration not open</Button><Button to="/rules" variant="secondary">Read the rules</Button></div><h2>Tournament bracket</h2><Bracket /></section>;
}
