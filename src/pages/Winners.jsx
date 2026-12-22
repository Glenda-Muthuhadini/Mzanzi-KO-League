import { Trophy } from 'lucide-react';
import { useLeague } from '../contexts/League';
import Button from '../components/ui/Button';
import { EventLink } from '../components/ui/LeaguePage';
export default function Winners() {
  const { events, name } = useLeague();
  const winners = events.filter((t) => t.winner);
  return (
    <section className="container page-section league">
      <header className="ko-banner">
        <p className="eyebrow">HALL OF CHAMPIONS</p>
        <h1>
          League winners<span className="lime">.</span>
        </h1>
      </header>
      {!winners.length ? (
        <div className="empty-state">
          <Trophy size={48} className="lime" />
          <h2>The first crown is still waiting.</h2>
          <p>Champions appear here after a tournament final is confirmed.</p>
          <Button to="/tournaments">Explore tournaments</Button>
        </div>
      ) : (
        <div className="ko-grid">
          {winners.map((t) => (
            <article className="panel" key={t.id}>
              <Trophy className="lime" />
              <h2>{name(t.winner)}</h2>
              <EventLink t={t} />
              <p>
                R{t.prize}
                {t.payout && ' · Payout ' + t.payout.status}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
