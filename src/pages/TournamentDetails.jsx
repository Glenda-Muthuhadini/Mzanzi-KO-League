import { useAuth } from '../hooks/useAuth';
import { useParams } from 'react-router-dom';
import { useLeague } from '../contexts/League';
import { available } from '../services/tournamentService';
import Bracket from '../components/tournament/Bracket';
import TournamentTerms from '../components/tournament/TournamentTerms';
import Button from '../components/ui/Button';
import NotFound from './NotFound';
export default function TournamentDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { events, name } = useLeague();
  const t = events.find((x) => x.id === id);
  if (!t) return <NotFound />;
  const entered = user && t.entries.some((e) => e.player === 'You');
  return (
    <section className="container page-section league">
      <header className="ko-banner">
        <p className="eyebrow">{t.status.toUpperCase()}</p>
        <h1>{t.name}</h1>
        {t.platform} · {t.starts_at.replace('T', ' ')} SAST
      </header>
      <div className="detail-stats">
        {[
          ['Entry fee', 'R' + t.fee],
          ['Confirmed', t.confirmed + ' / ' + t.capacity],
          ['First prize', 'R' + t.prize],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            {k}
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <h2>{t.winner ? 'Champion · ' + name(t.winner) : 'Knockout format'}</h2>
      <p>{t.rules}</p>
      <TournamentTerms />
      <p>Entry deadline · {t.cutoff.replace('T', ' ')} SAST.</p>
      <div className="page-actions">
        {entered || available(t) ? (
          <Button to={'/payment/' + id}>{entered ? 'View entry' : 'Enter tournament'}</Button>
        ) : (
          <span>Entry unavailable</span>
        )}
        <Button to="/rules" variant="secondary">
          League rules
        </Button>
      </div>
      <h2>Tournament bracket</h2>
      <Bracket t={t} />
    </section>
  );
}
