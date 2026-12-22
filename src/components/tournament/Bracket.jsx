import { useLeague } from '../../contexts/League';
import MatchCard from './MatchCard';
export default function Bracket({ t }) {
  const { name } = useLeague();
  if (!t.rounds.length)
    return (
      <div className="panel">
        Fixtures appear after verification closes. Play-ins and byes depend on the number of confirmed
        players.
      </div>
    );
  return (
    <div className="ko-grid">
      {t.rounds.map((r) => (
        <section key={r.label}>
          <h3>{r.label}</h3>
          {r.matches.map((m) => (
            <MatchCard key={m.id} m={m} />
          ))}
          {!!r.byes.length && <p>Through on byes · {r.byes.map(name).join(', ')}</p>}
        </section>
      ))}
    </div>
  );
}
