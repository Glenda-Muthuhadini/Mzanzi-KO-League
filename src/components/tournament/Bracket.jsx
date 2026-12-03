import MatchCard from './MatchCard';
export default function Bracket({ matches = [] }) {
  if (!matches.length) return <div className="empty-state"><h3>The road to the final starts here.</h3><p>Fixtures will appear after participants are confirmed and an administrator publishes the bracket.</p></div>;
  return <div className="card-grid">{matches.map(match => <MatchCard key={match.id} match={match} />)}</div>;
}
