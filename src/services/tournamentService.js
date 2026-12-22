export const sast = (date) => new Date(new Date(date).getTime() + 7200000).toISOString().slice(0, 16);
export const today = () => sast(Date.now()).slice(0, 10);
export const available = (t) =>
  t.status === 'Open' && t.confirmed < t.capacity && t.cutoff > sast(Date.now());

// API player IDs are separate from auth IDs. Mark only this session's own player.
export function mapLeague(data) {
  const self = (p) => (p && p === data.profile.id ? 'You' : p);
  const events = data.events.map((t, i) => {
    const event = {
      ...t,
      registration: t.status,
      edition: String(i + 1).padStart(2, '0'),
      description: t.platform + ' · Single elimination',
      starts_at: sast(t.starts_at),
      cutoff: sast(t.cutoff),
      winner: self(t.winner),
      entries: t.entries.map((e) => ({ ...e, player: self(e.player) })),
      rounds: t.rounds.map((r) => ({
        ...r,
        byes: r.byes.map(self),
        matches: r.matches.map((m) => ({ ...m, players: m.players.map(self), winner: self(m.winner) })),
      })),
    };
    event.availability = available(event) ? 'open' : 'closed';
    if (event.status === 'Open' && !available(event))
      event.status = event.confirmed >= event.capacity ? 'Full' : 'Closed';
    return event;
  });
  return {
    ...data,
    events,
    profile: data.profile.id ? data.profile : {},
    name: (p) => (p === 'You' ? data.profile.name : data.names[p]),
  };
}
