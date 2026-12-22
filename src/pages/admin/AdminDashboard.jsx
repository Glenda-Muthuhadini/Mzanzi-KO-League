import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Banknote, History, Medal, Swords, Trophy, Wallet } from 'lucide-react';
import AdminEmpty from '../../components/ui/AdminEmpty';
import { useLeague } from '../../contexts/League';
import { overview } from '../../services/overview';
import LeaguePage, { localTime } from '../../components/ui/LeaguePage';
import Button from '../../components/ui/Button';
import '../../styles/overview.css';

function OverviewPanel({ title, to, children }) {
  return (
    <section className="panel overview-panel">
      <div className="hub-heading">
        <h2>{title}</h2>
        <Link to={to} aria-label={'View all ' + title.toLowerCase()}>
          View all <ArrowUpRight size={14} />
        </Link>
      </div>
      {children}
    </section>
  );
}

function Activity({ log }) {
  const [showAll, setShowAll] = useState(false);
  return (
    <section className="panel overview-activity">
      <div className="hub-heading">
        <h2>Activity history</h2>
        {log.length > 5 && (
          <Button variant="secondary" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show less' : 'Show all (' + log.length + ')'}
          </Button>
        )}
      </div>
      {log.length ? (
        (showAll ? log : log.slice(0, 5)).map((item, i) => (
          <div key={i} className="ko-row">
            {item.action}
            <small>{localTime(item.time)}</small>
          </div>
        ))
      ) : (
        <AdminEmpty icon={History} title="No activity yet">
          Tournament updates and admin decisions will appear here.
        </AdminEmpty>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const { events, log, adminProfile, name } = useLeague();
  const data = overview(events);
  const counts = [
    ['tournaments', 'Live tournaments', data.active, Trophy],
    ['payments', 'Pending payments', data.pending, Wallet],
    ['matches', 'Disputed matches', data.disputed, Swords],
    ['payouts', 'Payouts due', data.dueCount, Banknote],
  ];
  return (
    <LeaguePage admin title="League overview">
      {!adminProfile?.name && (
        <div className="hub-prompt">
          <strong>Set up your administrator profile</strong>
          <Link className="button button-primary" to="/admin/profile">
            Set up admin profile
          </Link>
        </div>
      )}
      <div className="hub-stats overview-counts">
        {counts.map(([path, label, count, Icon]) => (
          <Link key={path} to={'/admin/' + path}>
            <Icon size={20} />
            <span>{label}</span>
            <strong>{count}</strong>
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
      <div className="overview-grid">
        <OverviewPanel title="Latest tournaments" to="/admin/tournaments">
          {data.tournaments.length ? (
            data.tournaments.map((t) => (
              <Link className="overview-item" key={t.id} to={'/tournaments/' + t.id}>
                <div>
                  <strong>{t.name}</strong>
                  <small>
                    {t.starts_at.replace('T', ' ')} SAST · {t.confirmed}/{t.capacity} confirmed
                  </small>
                </div>
                <span className="table-status">{t.status}</span>
              </Link>
            ))
          ) : (
            <AdminEmpty icon={Trophy} title="No tournaments yet">
              Create your first tournament to open registration.
            </AdminEmpty>
          )}
        </OverviewPanel>
        <OverviewPanel title="Top winners" to="/winners">
          {data.leaders.length ? (
            data.leaders.map(({ player, wins, latest }, i) => (
              <Link className="overview-item champion" key={player} to={'/tournaments/' + latest.id}>
                <span className="winner-rank">{i + 1}</span>
                <div>
                  <strong>{name(player)}</strong>
                  <small>{latest.name}</small>
                </div>
                <b>
                  {wins} {wins === 1 ? 'title' : 'titles'}
                </b>
              </Link>
            ))
          ) : (
            <AdminEmpty icon={Medal} title="No winners yet">
              The top three players by tournament wins will appear here.
            </AdminEmpty>
          )}
        </OverviewPanel>
        <OverviewPanel title="Matches" to="/admin/matches">
          {data.matches.length ? (
            data.matches.map(({ match, t }) => (
              <Link
                className="overview-item"
                key={match.id}
                to={match.status === 'Disputed' ? '/admin/matches' : '/tournaments/' + t.id}
              >
                <div>
                  <strong>
                    {name(match.players[0])} {match.score ? match.score.join(' – ') : 'vs'}{' '}
                    {name(match.players[1])}
                  </strong>
                  <small>
                    {t.name} · {match.label}
                  </small>
                  {!match.winner && <small>Due {localTime(match.deadline)}</small>}
                </div>
                <span className={'table-status' + (match.status === 'Disputed' ? ' attention' : '')}>
                  {match.status}
                </span>
              </Link>
            ))
          ) : (
            <AdminEmpty icon={Swords} title="No matches yet">
              Matches will appear here when you publish a tournament bracket.
            </AdminEmpty>
          )}
        </OverviewPanel>
        <OverviewPanel title="Payouts due" to="/admin/payouts">
          {data.payouts.length ? (
            <>
              <div className="overview-total">
                Total outstanding <strong>R{data.dueAmount.toLocaleString('en-ZA')}</strong>
              </div>
              {data.payouts.map((t) => (
                <Link className="overview-item" key={t.id} to="/admin/payouts">
                  <div>
                    <strong>{name(t.winner)}</strong>
                    <small>{t.name}</small>
                  </div>
                  <div className="overview-amount">
                    <strong>R{t.prize}</strong>
                    <small className={t.payout.status === 'Failed' ? 'attention' : ''}>
                      {t.payout.status}
                    </small>
                  </div>
                </Link>
              ))}
            </>
          ) : (
            <AdminEmpty icon={Banknote} title="No payouts due">
              Outstanding prizes will appear here after a final is confirmed.
            </AdminEmpty>
          )}
        </OverviewPanel>
      </div>
      <Activity log={log} />
    </LeaguePage>
  );
}
