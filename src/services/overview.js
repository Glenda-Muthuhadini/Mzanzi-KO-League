import { fixtures } from './matchService.js';

function matchPriority(match) {
  if (match.status === 'Disputed') return 0;
  return match.winner ? 2 : 1;
}

export function overview(events) {
  const byKickoff = [...events].sort((a, b) => b.starts_at.localeCompare(a.starts_at));
  const titles = new Map();
  for (const t of byKickoff) {
    if (!t.winner) continue;
    const champion = titles.get(t.winner) || { player: t.winner, wins: 0, latest: t };
    champion.wins++;
    titles.set(t.winner, champion);
  }
  // Stable sort keeps the most recent winning tournament first for tied players.
  const leaders = [...titles.values()].sort((a, b) => b.wins - a.wins).slice(0, 3);
  const matches = events.flatMap((t) => fixtures(t).map((match) => ({ match, t })));
  matches.sort(({ match: a }, { match: b }) => {
    const priority = matchPriority(a) - matchPriority(b);
    if (priority) return priority;
    const time = Date.parse(a.deadline) - Date.parse(b.deadline);
    return a.winner ? -time : time;
  });
  const due = byKickoff.filter((t) => t.winner && t.payout && t.payout.status !== 'Paid');
  due.sort((a, b) => Number(b.payout.status === 'Failed') - Number(a.payout.status === 'Failed'));
  return {
    tournaments: byKickoff.slice(0, 5),
    leaders,
    matches: matches.slice(0, 5),
    payouts: due.slice(0, 5),
    active: events.filter((t) => t.status === 'In Progress').length,
    pending: events.flatMap((t) => t.entries).filter((e) => e.status === 'Pending').length,
    disputed: matches.filter(({ match }) => match.status === 'Disputed').length,
    dueCount: due.length,
    dueAmount: due.reduce((total, t) => total + t.prize, 0),
  };
}
