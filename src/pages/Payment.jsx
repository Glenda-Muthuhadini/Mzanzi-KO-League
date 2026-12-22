import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLeague } from '../contexts/League';
import { available, today } from '../services/tournamentService';
import { uploadProof } from '../services/paymentService';
import LeaguePage, { EventLink, localTime } from '../components/ui/LeaguePage';
import TournamentTerms from '../components/tournament/TournamentTerms';
import Button from '../components/ui/Button';
import NotFound from './NotFound';

function EntryAgreement({ tournament, terms }) {
  const { commit } = useLeague();
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  async function enter(event) {
    event.preventDefault();
    if (!accepted || busy) return;
    setBusy(true);
    const { id, rules } = tournament;
    if (!(await commit('enter', { id, accepted, terms, rules }))) {
      setAccepted(false);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={enter}>
      <label className="terms-check">
        <input
          type="checkbox"
          required
          checked={accepted}
          disabled={busy}
          onChange={(event) => setAccepted(event.target.checked)}
        />
        I agree to the terms and conditions of this tournament, including its match rules.
      </label>
      <Button type="submit" disabled={!accepted || busy}>
        {busy ? 'Entering…' : 'Enter tournament'}
      </Button>
    </form>
  );
}

export default function Payment() {
  const { id } = useParams();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const { events, commit, profile, settings } = useLeague();
  const lookup = (d) => d.events.find((t) => t.id === id);
  const t = lookup({ events });
  if (!t) return <NotFound />;
  const e = t.entries.find((x) => x.player === 'You');
  async function send(ev) {
    ev.preventDefault();
    if (busy) return;
    const form = new FormData(ev.currentTarget);
    setBusy(true);
    try {
      const proof = await uploadProof(user.id, e.ref, form.get('proof'));
      await commit('proof', { id, proof, date: form.get('date') });
    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <LeaguePage title="Tournament entry">
      <div className="ko-grid">
        <section className="panel">
          <EventLink t={t} />
          <h2>R{t.fee} entry</h2>
          <h3>Match rules</h3>
          <p>{e?.accepted_rules ?? t.rules}</p>
          <TournamentTerms accepted={e?.accepted_terms} />
          {e?.accepted_at && <p>Terms accepted on {localTime(e.accepted_at)}</p>}
          <p>
            Only verified entries count toward capacity. {t.confirmed} of {t.capacity} places confirmed.
          </p>
          {e && t.fee > 0 && (
            <p>
              Payment reference <strong className="lime">{e.ref}</strong>
            </p>
          )}
          <Button variant="secondary" to="/dashboard/entries">
            My entries
          </Button>
        </section>
        <section className="panel">
          <h2>{e?.status || 'Request a place'}</h2>
          <p>{e?.note}</p>
          {e?.status === 'Pending' ? (
            <p>Receipt submitted for verification. Check back here for the decision.</p>
          ) : e?.status === 'Confirmed' ? (
            <p>Your place is confirmed. Find your fixtures on the dashboard.</p>
          ) : e?.status === 'Rejected' ? (
            <Button to="/support">Get help</Button>
          ) : !available(t) ? (
            <p>Entries are unavailable.</p>
          ) : !profile.id ? (
            <Button to="/dashboard/profile">Complete your profile to enter</Button>
          ) : !e ? (
            <EntryAgreement
              key={JSON.stringify([id, settings.terms, t.rules])}
              tournament={t}
              terms={settings.terms}
            />
          ) : (
            <form onSubmit={send}>
              <p>
                {t.instructions} · Use reference {e.ref}.
              </p>
              <label>
                Payment date
                <input name="date" type="date" required max={today()} defaultValue={today()} />
              </label>
              <label>
                Bank proof (JPG, PNG or PDF up to 5 MB)
                <input required type="file" accept="image/jpeg,image/png,application/pdf" name="proof" />
              </label>
              <button disabled={busy} className="button button-primary">
                {busy ? 'Submitting…' : 'Submit proof'}
              </button>
            </form>
          )}
        </section>
      </div>
    </LeaguePage>
  );
}
