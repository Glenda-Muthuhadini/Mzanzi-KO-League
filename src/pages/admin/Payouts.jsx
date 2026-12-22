import { useState } from 'react';
import { Banknote } from 'lucide-react';
import { useLeague } from '../../contexts/League';
import { today } from '../../services/tournamentService';
import LeaguePage, { EventLink } from '../../components/ui/LeaguePage';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import AdminEmpty from '../../components/ui/AdminEmpty';

export default function Payouts() {
  const { events, name, commit } = useLeague();
  const [selected, setSelected] = useState(null);
  const completed = events.filter((t) => t.winner && t.payout);
  const due = completed.filter((t) => t.payout.status !== 'Paid');
  const paid = completed.filter((t) => t.payout.status === 'Paid');
  const event = due.find((t) => t.id === selected);
  function record(payout) {
    if (!payout.ref.trim()) throw Error('Enter the transfer reference.');
    if (!confirm('Record this payout as ' + payout.status + '?')) return false;
    return commit('payout', { id: event.id, ...payout });
  }
  function table(rows, label) {
    return (
      <table className="manage-table records" aria-label={label}>
        <thead>
          <tr>
            <th>Tournament</th>
            <th>Winner</th>
            <th>Prize</th>
            <th>Status</th>
            <th>Transfer</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <th scope="row">
                <EventLink t={t} />
              </th>
              <td data-label="Winner">{name(t.winner)}</td>
              <td data-label="Prize">R{t.prize}</td>
              <td data-label="Status">
                <span className="table-status">{t.payout.status}</span>
              </td>
              <td>
                {t.payout.ref && (
                  <small>
                    {t.payout.date} · {t.payout.ref}
                  </small>
                )}
                {t.payout.status !== 'Paid' &&
                  (t.winner === 'You' ? (
                    'Independent review required'
                  ) : (
                    <Button variant="secondary" onClick={() => setSelected(t.id)}>
                      Record transfer
                    </Button>
                  ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <LeaguePage admin title="Prize payouts">
      <div className="manage-toolbar">
        <h2>
          Payouts due <span>{due.length}</span>
        </h2>
      </div>
      {due.length ? (
        table(due, 'Payouts due')
      ) : (
        <AdminEmpty icon={Banknote} title="No payouts due">
          {paid.length
            ? 'All confirmed prizes have been paid.'
            : 'Prizes will appear here once tournament finals are confirmed.'}
        </AdminEmpty>
      )}
      {!!paid.length && (
        <>
          <div className="manage-toolbar">
            <h2>
              Payment history <span>{paid.length}</span>
            </h2>
          </div>
          {table(paid, 'Payout history')}
        </>
      )}
      {event && (
        <Modal
          title="Record transfer"
          submitLabel="Record transfer"
          onSubmit={record}
          onClose={() => setSelected(null)}
        >
          <strong>
            {event.name} · {name(event.winner)} · R{event.prize}
          </strong>
          <label>
            Transfer reference
            <input name="ref" required />
          </label>
          <label>
            Transfer date
            <input name="date" type="date" max={today()} defaultValue={today()} required />
          </label>
          <label>
            Status
            <select name="status">
              <option>Paid</option>
              <option>Failed</option>
            </select>
          </label>
        </Modal>
      )}
    </LeaguePage>
  );
}
