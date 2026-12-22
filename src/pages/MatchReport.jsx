import { useParams } from 'react-router-dom';
import { useLeague } from '../contexts/League';
import { fixtures } from '../services/matchService';
import LeaguePage, { ScoreForm, EventLink } from '../components/ui/LeaguePage';
import MatchCard from '../components/tournament/MatchCard';
import Button from '../components/ui/Button';
import NotFound from './NotFound';
export default function MatchReport() {
  const { id } = useParams();
  const { events, commit } = useLeague();
  const lookup = (t) => fixtures(t).find((m) => m.id === id && m.players.includes('You'));
  const t = events.find(lookup);
  if (!t) return <NotFound />;
  const m = lookup(t),
    side = m.players.indexOf('You'),
    own = m.reports[side];
  const active = !m.winner && m.status !== 'Disputed';
  function dispute(e) {
    e.preventDefault();
    const statement = e.currentTarget.statement.value.trim();
    if (statement) commit('dispute', { id: t.id, match: id, note: statement });
  }
  return (
    <LeaguePage title="Match report">
      <div className="ko-grid">
        <section className="panel">
          <EventLink t={t} />
          <MatchCard m={m} />
          <Button to="/dashboard/matches" variant="secondary">
            My matches
          </Button>
        </section>
        <section className="panel">
          <h2>{m.status}</h2>
          {own && (
            <p>
              Your report · {own[side]} – {own[1 - side]}
            </p>
          )}
          {active && !own && (
            <>
              <p>Include tie-break goals. Both reports must agree to advance.</p>
              <ScoreForm t={t} m={m} player="You" />
            </>
          )}
          {active && own && <p>Waiting for your opponent.</p>}
          {active ? (
            <details>
              <summary>Raise a dispute</summary>
              <form onSubmit={dispute}>
                <label>
                  What happened?
                  <input required pattern=".*\S.*" name="statement" />
                </label>
                <button className="button button-secondary">Send for review</button>
              </form>
            </details>
          ) : (
            <p>
              {m.reason ||
                m.statement ||
                (m.winner
                  ? 'Result locked.'
                  : 'Reports disagree. Progression is on hold for admin review.')}
            </p>
          )}
        </section>
      </div>
    </LeaguePage>
  );
}
