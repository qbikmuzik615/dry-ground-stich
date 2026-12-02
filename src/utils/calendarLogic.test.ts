import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMonthGrid,
  buildSeedDryGroundEvents,
  buildUpdatedAttendeesForRsvp,
  classifyCalendarEvent,
  filterCalendarEvents,
  groupEventsByDateKey,
  mergeGoogleAndSeedEvents,
} from './calendarLogic';

test('buildMonthGrid generates complete Sunday-Saturday calendar grid with accurate today flag', () => {
  const grid = buildMonthGrid(2026, 10, new Date(2026, 10, 30)); // Nov 2026
  assert.ok(grid.length === 35 || grid.length === 42);
  assert.equal(grid[0].dateKey, '2026-11-01'); // Nov 1, 2026 is a Sunday
  const todayCell = grid.find((c) => c.isToday);
  assert.ok(todayCell);
  assert.equal(todayCell.dateKey, '2026-11-30');
  assert.equal(todayCell.isCurrentMonth, true);
});

test('classifyCalendarEvent accurately separates milestones, recovery meetings, and house events', () => {
  assert.equal(
    classifyCalendarEvent('Jordan Davis — 90 Days Clean Medallion', 'Celebration dinner'),
    'milestone'
  );
  assert.equal(
    classifyCalendarEvent('NA — Recovery Together', 'Step study at Thompson Ln'),
    'meeting'
  );
  assert.equal(
    classifyCalendarEvent('AA Big Book Study', 'Music Row'),
    'meeting'
  );
  assert.equal(
    classifyCalendarEvent('Creekside Sunday Business Meeting', 'Weekly chore rotation'),
    'house'
  );
});

test('buildUpdatedAttendeesForRsvp updates existing user status without dropping other attendees', () => {
  const existing = [
    { email: 'admin@dryground.org', displayName: 'Marcus', responseStatus: 'accepted' as const },
    { email: 'resident@gmail.com', displayName: 'Jordan', responseStatus: 'needsAction' as const, self: true },
  ];
  const updated = buildUpdatedAttendeesForRsvp(existing, 'resident@gmail.com', 'accepted');
  assert.equal(updated.length, 2);
  assert.equal(updated[0].responseStatus, 'accepted');
  assert.equal(updated[1].responseStatus, 'accepted');

  // Appends when user is not yet in attendees list
  const appended = buildUpdatedAttendeesForRsvp(
    [{ email: 'admin@dryground.org', responseStatus: 'accepted' }],
    'newuser@gmail.com',
    'tentative'
  );
  assert.equal(appended.length, 2);
  assert.equal(appended[1].email, 'newuser@gmail.com');
  assert.equal(appended[1].responseStatus, 'tentative');
});

test('buildSeedDryGroundEvents populates house events, meetings, and milestones and supports filtering + grouping', () => {
  const seed = buildSeedDryGroundEvents(2026, 10);
  const houses = filterCalendarEvents(seed, { category: 'house', house: 'All Houses', searchQuery: '' });
  const meetings = filterCalendarEvents(seed, { category: 'meeting', house: 'All Houses', searchQuery: '' });
  const milestones = filterCalendarEvents(seed, { category: 'milestone', house: 'All Houses', searchQuery: '' });

  assert.ok(houses.length >= 4);
  assert.ok(meetings.length >= 6);
  assert.ok(milestones.length >= 3);

  const creeksideOnly = filterCalendarEvents(seed, {
    category: 'house',
    house: 'Creekside',
    searchQuery: 'Business',
  });
  assert.ok(creeksideOnly.length >= 4);
  assert.ok(creeksideOnly.every((e) => e.house === 'Creekside'));

  const grouped = groupEventsByDateKey(seed);
  assert.ok(Object.keys(grouped).length >= 12);
});

test('mergeGoogleAndSeedEvents prefers live Google Calendar events on title+date collision', () => {
  const seed = buildSeedDryGroundEvents(2026, 10);
  const firstSeed = seed[0];
  const googleOverride = {
    ...firstSeed,
    id: 'gcal-live-1',
    googleEventId: 'live-1',
    source: 'google' as const,
    organizerName: 'Live Google Calendar',
  };
  const merged = mergeGoogleAndSeedEvents([googleOverride], seed);
  assert.equal(merged.length, seed.length);
  const found = merged.find((e) => e.dateKey === firstSeed.dateKey && e.title === firstSeed.title);
  assert.equal(found?.source, 'google');
});
