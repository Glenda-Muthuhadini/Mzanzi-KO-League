import {
  ArrowRight,
  CalendarDays,
  Gamepad2,
  GitBranch,
  Layers3,
  Play,
  Trophy,
  UserPlus,
} from 'lucide-react';
import Button from '../components/ui/Button';
import TournamentCard from '../components/tournament/TournamentCard';
import { useLeague } from '../contexts/League';

const steps = [
  { icon: UserPlus, title: 'Create an Account', text: 'Sign up and get your player profile ready.' },
  {
    icon: Trophy,
    title: 'Join a Tournament',
    text: 'Choose your competition. Once entries open, secure your spot.',
  },
  {
    icon: Gamepad2,
    title: 'Play & Report',
    text: 'Play your matches and submit results for verification.',
  },
  {
    icon: Trophy,
    title: 'Win & Get Paid',
    text: 'Top the competition and claim your prize after verification.',
  },
];

export default function Home() {
  const { events: events } = useLeague();
  return (
    <div className="landing">
      <section className="landing-hero" aria-labelledby="league-title">
        <div className="landing-hero-art" aria-hidden="true">
          <img src="/images/league-hero.webp" alt="" width="1536" height="1024" fetchPriority="high" />
        </div>
        <div className="container landing-hero-inner">
          <div className="landing-hero-copy">
            <span className="game-label">
              <Gamepad2 size={16} aria-hidden="true" /> eFootball Tournaments
            </span>
            <h1 id="league-title" className="league-title">
              MZANZI <span>KO</span>
              <span className="league-title-sub">LEAGUE</span>
            </h1>
            <p className="landing-slogan">Enter. Compete. Conquer.</p>
            <p className="landing-description">
              South Africa's home for competitive eFootball. Join knockout tournaments, challenge top
              players, and play for the crown.
            </p>
            <div className="landing-hero-actions">
              <Button to="/tournaments">
                Explore Tournaments <ArrowRight size={17} />
              </Button>
              <a className="button button-secondary" href="#how-it-works">
                <Play size={15} /> How It Works
              </a>
            </div>
            <ul className="landing-features" aria-label="League format">
              <li>
                <Gamepad2 />
                <span>Play eFootball</span>
              </li>
              <li>
                <GitBranch />
                <span>Knockout Format</span>
              </li>
              <li>
                <Trophy />
                <span>Win Cash Prizes</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
      <section className="container landing-tournaments" aria-labelledby="upcoming-title">
        <div className="landing-section-heading">
          <div className="landing-heading-group">
            <span className="section-icon">
              <CalendarDays aria-hidden="true" />
            </span>
            <div>
              <h2 id="upcoming-title">Featured Tournaments</h2>
              <p>Find your next challenge. Bring your best game.</p>
            </div>
          </div>
          <Button to="/tournaments" variant="ghost">
            View All Tournaments <ArrowRight size={17} />
          </Button>
        </div>
        {!events.length && (
          <div className="panel">
            <h3>No tournaments published yet</h3>
            <p>Registration dates, fees and prizes will appear here when the next competition opens.</p>
            <Button to="/rules" variant="secondary">
              Read league rules
            </Button>
          </div>
        )}
        <div className="landing-tournament-grid">
          {events.slice(0, 3).map((t) => (
            <TournamentCard key={t.id} tournament={t} compact />
          ))}
        </div>
      </section>
      <section id="how-it-works" className="container landing-how" aria-labelledby="how-title">
        <div className="landing-heading-group">
          <span className="section-icon">
            <Layers3 aria-hidden="true" />
          </span>
          <div>
            <h2 id="how-title">How It Works</h2>
            <p>Simple. Fair. Competitive.</p>
          </div>
        </div>
        <ol className="landing-steps">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <span className="landing-step-icon">
                <Icon size={29} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3>
                {index + 1}. {title}
              </h3>
              <p>{text}</p>
              {index < steps.length - 1 && (
                <ArrowRight className="step-arrow" size={22} strokeWidth={1.2} aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
      </section>
      <section className="container landing-cta-wrap" aria-labelledby="ready-title">
        <div className="landing-cta">
          <div className="cta-copy">
            <h2 id="ready-title">Ready to Compete?</h2>
            <p>Join Mzanzi KO League and be part of South Africa's growing eFootball community.</p>
          </div>
          <div className="cta-trophy" aria-hidden="true">
            <Trophy size={92} strokeWidth={1.1} />
          </div>
          <Button to="/register">
            <UserPlus size={17} />
            Register Now <ArrowRight size={17} />
          </Button>
        </div>
        <p className="landing-footnote">
          Community-run competition. Not affiliated with or endorsed by KONAMI.
        </p>
      </section>
    </div>
  );
}
