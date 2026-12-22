import { useState } from 'react';
import { Swords } from 'lucide-react';
import { useLeague } from '../../contexts/League';
import { fixtures } from '../../services/matchService';
import LeaguePage, { ScoreForm, EventLink } from '../../components/ui/LeaguePage';
import MatchCard from '../../components/tournament/MatchCard';
import Button from '../../components/ui/Button';
import AdminEmpty from '../../components/ui/AdminEmpty';
export default function ManageMatches() {
  const { events, name } = useLeague();
  const [editing, setEditing] = useState(null);
  const rows = events
    .flatMap((t) => fixtures(t).map((m) => ({ t, m })))
    .sort((a, b) => Number(b.m.status === 'Disputed') - Number(a.m.status === 'Disputed'));
  return (
    <LeaguePage admin title="Match review">
      <div className="manage-toolbar">
        <h2>
          Published matches <span>{rows.length}</span>
        </h2>
      </div>
      {!rows.length ? (
        <AdminEmpty icon={Swords} title="No matches yet">
          Matches will appear here when you publish a tournament bracket.
        </AdminEmpty>
      ) : (
        <p>Disputes appear first. Scores follow fixture order.</p>
      )}
      <div className="ko-grid">
        {rows.map(({ m, t }) => (
          <article className="panel" key={m.id}>
            <EventLink t={t} />
            <MatchCard m={m} />
            {m.status === 'Disputed' ? (
              <>
                <p>{m.statement || 'Conflicting reports'}</p>
                {m.reports.map(
                  (score, i) =>
                    score && (
                      <p key={i}>
                        {name(m.players[i])} reported {score.join(' – ')}
                      </p>
                    )
                )}
                {m.players.includes('You') ? (
                  <p>Another administrator must review this match.</p>
                ) : editing === m.id ? (
                  <>
                    <ScoreForm t={t} m={m} decision player={m.players[0]} />
                    <Button variant="secondary" onClick={() => setEditing(null)}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button variant="secondary" onClick={() => setEditing(m.id)}>
                    Resolve dispute
                  </Button>
                )}
              </>
            ) : m.winner ? (
              <p>{m.reason || 'Reports matched'}</p>
            ) : (
              m.players.map((p, i) =>
                m.reports[i] ? (
                  <p key={p}>{name(p)} submitted</p>
                ) : p === 'You' ? (
                  <Button key={p} to={'/matches/' + m.id + '/report'}>
                    My report
                  </Button>
                ) : (
                  <p key={p}>Waiting for {name(p)}</p>
                )
              )
            )}
          </article>
        ))}
      </div>
    </LeaguePage>
  );
}
