import { useLeague } from '../../contexts/League';
import { localTime } from '../ui/LeaguePage';
import Button from '../ui/Button';
export default function MatchCard({ m, personal }) {
  const { name } = useLeague();
  return (
    <article className="ko-match">
      <small>
        {m.label} · {m.status}
      </small>
      {m.players.map((p, i) => (
        <div key={p} className={p === m.winner ? 'lime' : ''}>
          <strong>{name(p)}</strong>
          <b>{m.score?.[i] ?? '–'}</b>
        </div>
      ))}
      <small>Due {localTime(m.deadline)}</small>
      {personal && (
        <Button variant="secondary" to={'/matches/' + m.id + '/report'}>
          {m.winner || m.status === 'Disputed' || m.reports[m.players.indexOf('You')]
            ? 'View report'
            : 'Report score'}
        </Button>
      )}
    </article>
  );
}
