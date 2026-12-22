import { Link, Navigate } from 'react-router-dom';
import { ArrowUpRight, Medal, Swords, Ticket, UserRound } from 'lucide-react';
import { useLeague } from '../contexts/League';
import { fixtures } from '../services/matchService';
import LeaguePage, { EventLink } from '../components/ui/LeaguePage';
import MatchCard from '../components/tournament/MatchCard';
import Button from '../components/ui/Button';

const titles = { matches: 'My matches', entries: 'My entries' };

export default function Dashboard({ view = 'overview', defaultLanding = false }) {
  const { events, profile, admin } = useLeague();
  if (defaultLanding && admin) return <Navigate to="/admin" replace />;
  const overview = view === 'overview';
  const entries = events.filter((t) => t.entries.some((e) => e.player === 'You'));
  const matches = entries
    .flatMap((t) =>
      fixtures(t)
        .filter((m) => m.players.includes('You'))
        .map((m) => ({ m, t }))
    )
    .sort(
      (a, b) =>
        Number(!!a.m.winner) - Number(!!b.m.winner) ||
        Date.parse(a.m.deadline) - Date.parse(b.m.deadline)
    );
  const pending = matches.filter(({ m }) => !m.winner);
  const stats = [
    ['Active matches', pending.length, Swords, '/dashboard/matches'],
    ['My entries', entries.length, Ticket, '/dashboard/entries'],
    ['Tournaments won', entries.filter((t) => t.winner === 'You').length, Medal, '/winners'],
  ];
  return (
    <LeaguePage title={titles[view] || (profile.name ? 'Welcome, ' + profile.name : 'Your dashboard')}>
      {overview && (
        <>
          {!profile.id && (
            <div className="hub-prompt">
              <UserRound size={21} />
              <strong>Complete your player profile to enter tournaments.</strong>
              <Button to="/dashboard/profile">Set up profile</Button>
            </div>
          )}
          <div className="hub-stats">
            {stats.map(([label, count, Icon, to]) => (
              <Link key={label} to={to}>
                <Icon size={21} />
                <span>{label}</span>
                <strong>{count}</strong>
                <ArrowUpRight size={16} />
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="ko-grid">
        {(overview || view === 'matches') && (
          <section className="panel">
            <div className="hub-heading">
              <h2>{overview ? 'My matches' : 'Fixtures and results'}</h2>
              {overview && <Link to="/dashboard/matches">View all →</Link>}
            </div>
            {matches.length ? (
              (overview ? matches.slice(0, 2) : matches).map(({ t, m }) => (
                <div key={m.id}>
                  <EventLink t={t} />
                  <MatchCard m={m} personal />
                </div>
              ))
            ) : (
              <p>Your fixtures will appear here once the bracket is published.</p>
            )}
          </section>
        )}
        {(overview || view === 'entries') && (
          <section className="panel">
            <div className="hub-heading">
              <h2>{overview ? 'My entries' : 'Entry status'}</h2>
              {overview && <Link to="/dashboard/entries">View all →</Link>}
            </div>
            {!entries.length && <p>You haven’t entered a tournament yet.</p>}
            {(overview ? entries.slice(0, 3) : entries).map((t) => (
              <div className="ko-row" key={t.id}>
                <EventLink t={t} />
                <Button variant="secondary" to={'/payment/' + t.id}>
                  {t.entries.find((e) => e.player === 'You').status} →
                </Button>
              </div>
            ))}
            <Button to="/tournaments">
              Find a tournament <ArrowUpRight size={16} />
            </Button>
          </section>
        )}
      </div>
    </LeaguePage>
  );
}
