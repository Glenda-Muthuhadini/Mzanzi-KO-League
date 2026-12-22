import { ArrowRight, CalendarDays, Clock3, Users, Trophy, Gamepad2, Coins } from 'lucide-react';
import Button from '../ui/Button';
export default function TournamentCard({ tournament: t, compact = false }) {
  if (compact)
    return (
      <article className="landing-tournament-card">
        <div className="landing-card-top">
          <span className="game-label">
            <Gamepad2 size={13} aria-hidden="true" /> eFootball
          </span>
          <span className={`preview-badge ${t.availability === 'closed' ? 'preview-badge-muted' : ''}`}>
            {t.status}
          </span>
        </div>
        <h3>{t.name}</h3>
        <ul className="landing-card-stats" aria-label="Tournament format">
          <li>
            <Users size={15} aria-hidden="true" />
            {t.capacity} Players
          </li>
          <li>
            <Coins size={15} aria-hidden="true" />R{t.fee} Entry
          </li>
          <li>
            <Trophy size={15} aria-hidden="true" />R{t.prize} Prize
          </li>
        </ul>
        <p className="landing-card-date">
          <CalendarDays size={15} aria-hidden="true" /> {t.starts_at.replace('T', ' ')}
        </p>
        <Button
          to={`/tournaments/${t.id}`}
          variant={t.availability === 'closed' ? 'secondary' : 'primary'}
        >
          View Tournament <ArrowRight size={15} />
        </Button>
      </article>
    );
  return (
    <article className={`competition-card competition-card-${t.edition}`}>
      <div className="competition-card-hero">
        <div className="competition-card-image" aria-hidden="true">
          <img src="/images/tournaments-hero.webp" alt="" width="1536" height="1024" loading="lazy" />
        </div>
        <div className="competition-card-top">
          <span className="game-label">
            <Gamepad2 size={13} aria-hidden="true" /> eFootball
          </span>
          <span className={`preview-badge ${t.availability === 'closed' ? 'preview-badge-muted' : ''}`}>
            {t.status}
          </span>
        </div>
        <h2>{t.name}</h2>
        <p>{t.description}</p>
      </div>
      <div className="competition-card-body">
        <ul className="competition-stats" aria-label="Tournament format">
          <li>
            <Users size={17} aria-hidden="true" />
            {t.capacity} Players
          </li>
          <li>
            <Coins size={17} aria-hidden="true" />R{t.fee} Entry
          </li>
          <li>
            <Trophy size={17} aria-hidden="true" />R{t.prize} Prize
          </li>
        </ul>
        <div className="competition-schedule">
          <span>
            <CalendarDays size={17} aria-hidden="true" />
            {t.starts_at.replace('T', ' ')}
          </span>
          <span>
            <Clock3 size={17} aria-hidden="true" />
            SAST
          </span>
        </div>
        <div className="competition-capacity">
          <div>
            <span>Confirmed entries</span>
            <span>
              {t.confirmed} / {t.capacity}
            </span>
          </div>
          <progress
            value={t.confirmed}
            max={t.capacity}
            aria-label={`Confirmed entries for ${t.name}`}
          />
          <p>
            {t.platform} · {t.status}
          </p>
        </div>
        <Button
          to={`/tournaments/${t.id}`}
          variant={t.availability === 'closed' ? 'secondary' : 'primary'}
        >
          View Tournament <ArrowRight size={16} />
        </Button>
      </div>
    </article>
  );
}
