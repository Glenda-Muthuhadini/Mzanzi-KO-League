import { Link } from 'react-router-dom';
import { useLeague } from '../../contexts/League';
export default function LeaguePage({ title, admin, children }) {
  return (
    <section className="league">
      <header className="ko-banner">
        <p className="eyebrow">{admin ? 'LEAGUE ADMIN' : 'PLAYER HUB'}</p>
        <h1>
          {title}
          <span className="lime">.</span>
        </h1>
      </header>
      {children}
    </section>
  );
}
export function ScoreForm({ t, m, player, decision = false }) {
  const { commit, name } = useLeague();
  const other = m.players.find((p) => p !== player);
  function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const scores = [+form.get('own'), +form.get('other')];
    if (!confirm(decision ? 'Resolve this dispute and advance the winner?' : 'Lock this report?'))
      return;
    commit(decision ? 'resolve' : 'report', {
      id: t.id,
      match: m.id,
      own: scores[0],
      other: scores[1],
      note: form.get('reason'),
    });
  }
  return (
    <form onSubmit={submit}>
      <div className="ko-grid">
        <label>
          {name(player)}
          <input name="own" type="number" min="0" max="99" required />
        </label>
        <label>
          {name(other)}
          <input name="other" type="number" min="0" max="99" required />
        </label>
      </div>
      {decision && (
        <label>
          Decision reason
          <input name="reason" required />
        </label>
      )}
      <button className="button button-primary">{decision ? 'Resolve dispute' : 'Submit score'}</button>
    </form>
  );
}
export function EventLink({ t }) {
  return (
    <Link className="lime" to={'/tournaments/' + t.id}>
      {t.name} ↗
    </Link>
  );
}
export function localTime(time) {
  return (
    new Date(time).toLocaleString('en-ZA', {
      timeZone: 'Africa/Johannesburg',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' SAST'
  );
}
