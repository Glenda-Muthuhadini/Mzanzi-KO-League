import test from 'node:test';
import assert from 'node:assert/strict';
import { mapLeague, sast, available } from './src/services/tournamentService.js';
import { fixtures } from './src/services/matchService.js';
import { overview } from './src/services/overview.js';

test('overview ranks actual champions and prioritises unresolved work without changing the event list', () => {
  const events = ['a', 'b', 'a', 'c', 'd', 'b'].map((winner, i) => ({
    id: i,
    winner,
    starts_at: '2026-10-0' + (i + 1),
    prize: 100,
    payout: { status: ['Pending', 'Failed', 'Paid'][i % 3] },
    entries: [],
    rounds: [
      { matches: [{ status: i === 1 ? 'Disputed' : 'Scheduled', deadline: '2026-10-0' + (i + 1) }] },
    ],
  }));
  const result = overview(events);
  assert.deepEqual(
    result.tournaments.map((t) => t.id),
    [5, 4, 3, 2, 1]
  );
  assert.deepEqual(
    result.leaders.map((x) => [x.player, x.wins]),
    [
      ['b', 2],
      ['a', 2],
      ['d', 1],
    ]
  );
  assert.equal(result.dueCount, 4);
  assert.equal(result.dueAmount, 400);
  assert.equal(result.payouts[0].payout.status, 'Failed');
  assert.equal(result.matches[0].match.status, 'Disputed');
  assert.equal(events[0].id, 0);
  assert.equal(overview([]).leaders.length, 0);
});
test('empty API response stays empty', () => {
  const res = mapLeague({ events: [], profile: { id: null }, names: {} });
  assert.deepEqual(res.events, []);
  assert.deepEqual(res.profile, {});
});
test('account identity is scoped to the current player and never to a display name', () => {
  const raw = {
    names: { a: 'You', b: 'Player B' },
    profile: { id: 'b', name: 'Player B' },
    events: [
      {
        status: 'Completed',
        starts_at: '2026-12-31T22:00:00Z',
        cutoff: '2026-12-31T18:00:00Z',
        winner: 'b',
        entries: [{ player: 'b' }],
        rounds: [{ byes: ['a'], matches: [{ players: ['a', 'b'], winner: 'b' }] }],
      },
    ],
  };
  const { events, name } = mapLeague(raw);
  assert.deepEqual(fixtures(events[0])[0].players, ['a', 'You']);
  assert.equal(name('You'), 'Player B');
  assert.equal(events[0].entries[0].player, 'You');
  assert.equal(events[0].winner, 'You');
  assert.equal(events[0].starts_at, '2027-01-01T00:00');
  assert.equal(sast('2026-12-31T21:59:00Z'), '2026-12-31T23:59');
  assert.equal(available(events[0]), false);
});
test('closed, expired and full events decline new entries', () => {
  const event = { capacity: 2, confirmed: 1, status: 'Open', cutoff: '2099-12-01T00:00' };
  assert.equal(available(event), true);
  for (const patch of [{ status: 'Closed' }, { confirmed: 2 }, { cutoff: '2000-01-01T00:00' }])
    assert.equal(available({ ...event, ...patch }), false);
});
