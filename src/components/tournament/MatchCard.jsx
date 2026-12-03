import StatusBadge from '../ui/StatusBadge';
export default function MatchCard({ match }) {
  return <article className="panel match-card"><div className="section-heading"><span>{match.round || 'Fixture'}</span><StatusBadge>{match.status || 'Awaiting fixtures'}</StatusBadge></div><p>{match.home || 'Player to be confirmed'} <strong>{match.homeScore ?? '–'}</strong></p><p>{match.away || 'Opponent to be confirmed'} <strong>{match.awayScore ?? '–'}</strong></p></article>;
}
