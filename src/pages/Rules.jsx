import { useLeague } from '../contexts/League';
import TournamentTerms from '../components/tournament/TournamentTerms';
export default function Rules() {
  const {
    settings: { rules },
  } = useLeague();
  return (
    <section className="container page-section narrow">
      <header className="ko-banner">
        <p className="eyebrow">RESPECT THE GAME</p>
        <h1>
          League rules<span className="lime">.</span>
        </h1>
        <p className="page-intro">Check the rules of each competition before entering.</p>
      </header>
      <TournamentTerms />
      {rules.map(([title, text], index) => (
        <article className="rule panel" key={index}>
          <span className="eyebrow">{String(index + 1).padStart(2, '0')}</span>
          <h2>{title}</h2>
          <p>{text}</p>
        </article>
      ))}
    </section>
  );
}
