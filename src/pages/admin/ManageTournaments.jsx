import { useState } from 'react';
import AdminEmpty from '../../components/ui/AdminEmpty';
import { Plus, Trophy } from 'lucide-react';
import { useLeague } from '../../contexts/League';
import { sast } from '../../services/tournamentService';
import LeaguePage, { EventLink } from '../../components/ui/LeaguePage';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

function TournamentForm({ onClose }) {
  const { commit } = useLeague();
  const [paid, setPaid] = useState(false);
  function create(fields) {
    if (fields.cutoff <= sast(Date.now())) throw Error('Registration must close in the future.');
    if (fields.starts_at <= fields.cutoff) throw Error('Kickoff must be after registration closes.');
    for (const key of ['name', 'platform', 'rules', 'instructions']) fields[key] = fields[key].trim();
    if (!fields.name || !fields.platform || !fields.rules)
      throw Error('Enter the tournament name, platform and match rules.');
    if (+fields.fee > 0 && !fields.instructions)
      throw Error('Add payment instructions for paid entries.');
    return commit('create', {
      ...fields,
      starts_at: fields.starts_at + '+02:00',
      cutoff: fields.cutoff + '+02:00',
    });
  }
  return (
    <Modal title="Create tournament" submitLabel="Create and open" onClose={onClose} onSubmit={create}>
      <div className="form-fields">
        <label>
          Tournament name
          <input name="name" maxLength={50} required />
        </label>
        <label>
          Platform
          <input name="platform" maxLength={40} required />
        </label>
      </div>
      <div className="form-fields amounts">
        <label>
          Entry fee (R)
          <input
            type="number"
            name="fee"
            min="0"
            required
            onChange={(e) => setPaid(+e.target.value > 0)}
          />
        </label>
        <label>
          Prize (R)
          <input type="number" name="prize" min="0" required />
        </label>
        <label>
          Capacity
          <input type="number" name="capacity" min="2" max="64" required />
        </label>
      </div>
      <div className="form-fields">
        <label>
          Registration closes (SAST)
          <input name="cutoff" type="datetime-local" required />
        </label>
        <label>
          Kickoff (SAST)
          <input name="starts_at" type="datetime-local" required />
        </label>
      </div>
      <label>
        Match rules and terms
        <textarea rows="3" maxLength={4000} required name="rules" />
      </label>
      <label>
        Payment instructions {paid ? '(required)' : '(for paid entries)'}
        <textarea rows="2" maxLength={1000} name="instructions" required={paid} />
      </label>
    </Modal>
  );
}

function TournamentActions({ event: t }) {
  const { commit } = useLeague();
  const [busy, setBusy] = useState(false);
  async function change(action, label) {
    if (!confirm(label + ' for ' + t.name + '?')) return;
    setBusy(true);
    try {
      await commit(action, { id: t.id });
    } finally {
      setBusy(false);
    }
  }
  function action(op, label) {
    return (
      <Button disabled={busy} variant="secondary" onClick={() => change(op, label)}>
        {label}
      </Button>
    );
  }
  return (
    <div className="ko-buttons">
      <Button variant="secondary" to={'/tournaments/' + t.id}>
        View
      </Button>
      {t.registration === 'Open' && action('close', 'Close entries')}
      {t.registration === 'Closed' && (
        <>
          {t.cutoff > sast(Date.now()) && action('open', 'Open entries')}
          {action('publish', 'Publish bracket')}
        </>
      )}
    </div>
  );
}

export default function ManageTournaments() {
  const { events } = useLeague();
  const [creating, setCreating] = useState(false);
  return (
    <LeaguePage admin title="Tournaments">
      <div className="manage-toolbar">
        <h2>
          All tournaments <span>{events.length}</span>
        </h2>
        <Button onClick={() => setCreating(true)} aria-haspopup="dialog">
          <Plus size={17} />
          Create Tournaments
        </Button>
      </div>
      {creating && <TournamentForm onClose={() => setCreating(false)} />}
      {!events.length ? (
        <AdminEmpty icon={Trophy} title="No tournaments yet">
          Create your first tournament to open registration.
        </AdminEmpty>
      ) : (
        <table className="manage-table" aria-label="Tournaments">
          <thead>
            <tr>
              <th>Tournament</th>
              <th>Kickoff (SAST)</th>
              <th>Confirmed</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((t) => (
              <tr key={t.id}>
                <th scope="row">
                  <EventLink t={t} />
                  <small>
                    {t.platform} · R{t.fee} entry · R{t.prize} prize
                  </small>
                </th>
                <td data-label="Kickoff (SAST)">{t.starts_at.replace('T', ' ')}</td>
                <td data-label="Confirmed">
                  {t.confirmed} / {t.capacity}
                </td>
                <td data-label="Status">
                  <span className="table-status">{t.status}</span>
                </td>
                <td>
                  <TournamentActions event={t} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </LeaguePage>
  );
}
