import { useState } from 'react';
import { Wallet, SlidersHorizontal } from 'lucide-react';
import { useLeague } from '../../contexts/League';
import { downloadProof } from '../../services/paymentService';
import LeaguePage from '../../components/ui/LeaguePage';
import AdminEmpty from '../../components/ui/AdminEmpty';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';

function Review({ t, e, onClose }) {
  const { commit, name } = useLeague();
  const [status, setStatus] = useState('Confirmed');
  const approving = status === 'Confirmed';
  async function decide({ note, checked }) {
    if (!note.trim()) throw Error('Enter a transaction ID or a reason.');
    if (!confirm('Set ' + e.ref + ' to ' + status + '?')) return false;
    return commit('review', {
      id: t.id,
      ref: e.ref,
      status,
      note: note.trim(),
      checked: checked === 'on',
    });
  }
  return (
    <Modal title="Review payment" submitLabel="Confirm decision" onSubmit={decide} onClose={onClose}>
      <strong>
        {name(e.player)} · R{t.fee} · {t.name}
      </strong>
      <p>
        {e.ref} · {e.date}
      </p>
      {e.proof && (
        <Button variant="secondary" onClick={() => downloadProof(e.proof)}>
          Download proof
        </Button>
      )}
      <label>
        Decision
        <select value={status} onChange={(ev) => setStatus(ev.target.value)}>
          <option value="Confirmed">Approve</option>
          <option value="Resubmit">Request resubmission</option>
          <option value="Rejected">Reject</option>
        </select>
      </label>
      <label key={status}>
        {approving ? 'Bank transaction ID' : 'Reason for the player'}
        <input required name="note" maxLength={120} />
      </label>
      {approving && (
        <label>
          <input type="checkbox" required name="checked" /> I checked the amount, reference, recipient
          and date against the bank record.
        </label>
      )}
    </Modal>
  );
}

export default function Payments() {
  const { events, name } = useLeague();
  const [event, setEvent] = useState(''),
    [status, setStatus] = useState(''),
    [date, setDate] = useState('');
  const [showFilters, setShowFilters] = useState(false),
    [review, setReview] = useState(null);
  const tournaments = events.filter((t) => t.fee > 0);
  const payments = tournaments.flatMap((t) => t.entries.map((e) => ({ t, e })));
  const rows = payments
    .filter(
      ({ e, t }) =>
        (!event || event === t.id) && (!status || e.status === status) && (!date || date === e.date)
    )
    .sort((a, b) => Number(b.e.status === 'Pending') - Number(a.e.status === 'Pending'));
  const selected = payments.find(({ e }) => e.ref === review && e.status === 'Pending');
  function clear() {
    setEvent('');
    setStatus('');
    setDate('');
  }
  return (
    <LeaguePage admin title="Payments">
      <div className="manage-toolbar">
        <h2>
          Payment records <span>{rows.length}</span>
        </h2>
        {!!payments.length && (
          <div className="ko-buttons">
            {(date || status || event) && (
              <Button variant="secondary" onClick={clear}>
                Clear filters
              </Button>
            )}
            <Button
              variant="secondary"
              aria-expanded={showFilters}
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </Button>
          </div>
        )}
      </div>
      {showFilters && !!payments.length && (
        <div className="ko-grid panel">
          <label>
            Tournament
            <select value={event} onChange={(e) => setEvent(e.target.value)}>
              <option value="">All tournaments</option>
              {tournaments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {['Awaiting payment', 'Pending', 'Confirmed', 'Rejected', 'Resubmit'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Payment date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        </div>
      )}
      {!payments.length ? (
        <AdminEmpty icon={Wallet} title="No payments yet">
          Payment records will appear when players enter a paid tournament.
        </AdminEmpty>
      ) : !rows.length ? (
        <AdminEmpty icon={Wallet} title="No matching payments">
          Change or clear your filters to see other payments.
        </AdminEmpty>
      ) : (
        <table className="manage-table records" aria-label="Payments">
          <thead>
            <tr>
              <th>Player</th>
              <th>Amount</th>
              <th>Reference</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ t, e }) => (
              <tr key={e.ref}>
                <th scope="row">
                  {name(e.player)}
                  <small>{t.name}</small>
                </th>
                <td data-label="Amount">R{t.fee}</td>
                <td data-label="Reference">
                  <div>
                    {e.ref}
                    <small>{e.date}</small>
                  </div>
                </td>
                <td data-label="Status">
                  <div>
                    <span className="table-status">{e.status}</span>
                    <small>{e.transaction || e.note}</small>
                  </div>
                </td>
                <td>
                  {e.status === 'Pending' ? (
                    e.player === 'You' ? (
                      'Independent review required'
                    ) : (
                      <Button variant="secondary" onClick={() => setReview(e.ref)}>
                        Review payment
                      </Button>
                    )
                  ) : e.proof ? (
                    <Button variant="secondary" onClick={() => downloadProof(e.proof)}>
                      Download proof
                    </Button>
                  ) : (
                    'Awaiting proof'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {selected && <Review {...selected} onClose={() => setReview(null)} />}
    </LeaguePage>
  );
}
