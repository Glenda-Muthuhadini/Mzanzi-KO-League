import { useLeague } from '../../contexts/League';

export default function TournamentTerms({ accepted }) {
  const { settings } = useLeague();
  const terms = accepted ?? settings.terms;
  return (
    <section className="panel tournament-terms">
      <h2>Tournament terms and conditions</h2>
      <ul>
        {terms
          .split('\n')
          .filter((line) => line.trim())
          .map((line, i) => (
            <li key={i}>{line}</li>
          ))}
      </ul>
    </section>
  );
}
