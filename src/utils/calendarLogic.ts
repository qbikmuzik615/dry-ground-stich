import type { GoogleCalendarAttendee, GoogleCalendarEvent } from '../lib/workspaceSuiteApi';

export type CalendarEventCategory = 'house' | 'meeting' | 'milestone';
export type RsvpStatus = 'accepted' | 'tentative' | 'declined' | 'needsAction';
export type DryGroundHouseFilter = 'All Houses' | 'Creekside' | 'Whitaker' | 'Benzing';

export interface UnifiedCalendarEvent {
  id: string;
  googleEventId?: string;
  source: 'google' | 'dryground';
  title: string;
  category: CalendarEventCategory;
  house: 'Creekside' | 'Whitaker' | 'Benzing' | 'All Houses';
  dateKey: string; // YYYY-MM-DD (local)
  startIso: string;
  endIso: string;
  allDay?: boolean;
  timeLabel: string;
  location: string;
  description: string;
  organizerName: string;
  hangoutLink?: string;
  htmlLink?: string;
  attendees: GoogleCalendarAttendee[];
  myRsvp: RsvpStatus;
  milestoneDays?: number;
  fellowship?: 'NA' | 'AA' | 'CA' | 'House';
}

export interface MonthDayCell {
  dateKey: string;
  year: number;
  month: number;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseDateKeyFromGoogleEvent(event: GoogleCalendarEvent): {
  dateKey: string;
  startIso: string;
  endIso: string;
  allDay: boolean;
  timeLabel: string;
} {
  if (event.start.date && !event.start.dateTime) {
    const dateKey = event.start.date.slice(0, 10);
    return {
      dateKey,
      startIso: `${dateKey}T00:00:00`,
      endIso: `${(event.end.date || dateKey).slice(0, 10)}T23:59:59`,
      allDay: true,
      timeLabel: 'All Day',
    };
  }

  const startIso = event.start.dateTime || new Date().toISOString();
  const endIso = event.end.dateTime || startIso;
  const startDate = new Date(startIso);
  const endDate = new Date(endIso);

  if (Number.isNaN(startDate.getTime())) {
    const fallback = new Date();
    const key = formatDateKey(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
    return { dateKey: key, startIso, endIso, allDay: false, timeLabel: 'Scheduled' };
  }

  const dateKey = formatDateKey(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );
  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const timeLabel = Number.isNaN(endDate.getTime())
    ? fmt(startDate)
    : `${fmt(startDate)} – ${fmt(endDate)}`;

  return { dateKey, startIso, endIso, allDay: false, timeLabel };
}

export function classifyCalendarEvent(
  summary: string,
  description = '',
  location = ''
): CalendarEventCategory {
  const haystack = `${summary} ${description} ${location}`.toLowerCase();

  if (
    /\b(milestone|medallion|chip|anniversary|clean\s*date|sober\s*date|\d+\s*days?\s*clean|\d+\s*months?\s*clean|\d+\s*years?\s*clean)\b/.test(
      haystack
    )
  ) {
    return 'milestone';
  }

  if (
    /\b(na\b|aa\b|ca\b|narcotics anonymous|alcoholics anonymous|cocaine anonymous|big book|12[- ]step|step study|fellowship|speaker meeting|thompson ln|music row|recovery together|freedom group)\b/.test(
      haystack
    )
  ) {
    return 'meeting';
  }

  return 'house';
}

export function detectHouseFromText(
  summary: string,
  location = '',
  description = ''
): UnifiedCalendarEvent['house'] {
  const haystack = `${summary} ${location} ${description}`.toLowerCase();
  if (haystack.includes('creekside')) return 'Creekside';
  if (haystack.includes('whitaker')) return 'Whitaker';
  if (haystack.includes('benzing')) return 'Benzing';
  return 'All Houses';
}

export function mapGoogleEventToUnified(
  event: GoogleCalendarEvent,
  userEmail?: string | null
): UnifiedCalendarEvent {
  const parsed = parseDateKeyFromGoogleEvent(event);
  const summary = event.summary?.trim() || 'Untitled Event';
  const description = event.description?.trim() || '';
  const location = event.location?.trim() || 'Nashville, TN';
  const category = classifyCalendarEvent(summary, description, location);
  const house = detectHouseFromText(summary, location, description);

  const attendees = event.attendees ?? [];
  const normalizedEmail = userEmail?.trim().toLowerCase();
  const selfAttendee = attendees.find(
    (a) => a.self || (normalizedEmail && a.email.toLowerCase() === normalizedEmail)
  );
  const myRsvp: RsvpStatus = selfAttendee?.responseStatus ?? 'needsAction';

  const meetUri =
    event.hangoutLink ||
    event.conferenceData?.entryPoints?.find((ep) => ep.entryPointType === 'video')?.uri;

  return {
    id: `gcal-${event.id}`,
    googleEventId: event.id,
    source: 'google',
    title: summary,
    category,
    house,
    dateKey: parsed.dateKey,
    startIso: parsed.startIso,
    endIso: parsed.endIso,
    allDay: parsed.allDay,
    timeLabel: parsed.timeLabel,
    location,
    description:
      description || 'Synced live from your connected Google Calendar.',
    organizerName:
      event.organizer?.displayName || event.organizer?.email || 'Google Calendar',
    hangoutLink: meetUri,
    htmlLink: event.htmlLink,
    attendees,
    myRsvp,
  };
}

export function buildUpdatedAttendeesForRsvp(
  existingAttendees: GoogleCalendarAttendee[] | undefined,
  userEmail: string,
  responseStatus: RsvpStatus
): GoogleCalendarAttendee[] {
  const cleanEmail = userEmail.trim();
  const normalized = cleanEmail.toLowerCase();
  const list = (existingAttendees ?? []).map((a) => ({ ...a }));

  const idx = list.findIndex(
    (a) => a.self || (normalized && a.email.toLowerCase() === normalized)
  );

  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      responseStatus,
    };
    return list;
  }

  if (cleanEmail) {
    list.push({
      email: cleanEmail,
      responseStatus,
      self: true,
    });
  }

  return list;
}

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  todayDate: Date = new Date()
): MonthDayCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayKey = formatDateKey(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate()
  );

  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;
  const cells: MonthDayCell[] = [];

  for (let i = 0; i < totalCells; i += 1) {
    const dayOffset = i - startWeekday + 1;
    const d = new Date(year, monthIndex, dayOffset);
    const cellYear = d.getFullYear();
    const cellMonth = d.getMonth();
    const cellDay = d.getDate();
    const dateKey = formatDateKey(cellYear, cellMonth, cellDay);
    cells.push({
      dateKey,
      year: cellYear,
      month: cellMonth,
      day: cellDay,
      isCurrentMonth: cellYear === year && cellMonth === monthIndex,
      isToday: dateKey === todayKey,
    });
  }

  return cells;
}

export function getMonthRangeIso(year: number, monthIndex: number): {
  timeMin: string;
  timeMax: string;
} {
  const start = new Date(year, monthIndex, 1, 0, 0, 0);
  const end = new Date(year, monthIndex + 1, 0, 23, 59, 59);
  return {
    timeMin: start.toISOString(),
    timeMax: end.toISOString(),
  };
}

function makeLocalEvent(params: {
  id: string;
  title: string;
  category: CalendarEventCategory;
  house: UnifiedCalendarEvent['house'];
  year: number;
  monthIndex: number;
  day: number;
  startHour: number;
  startMinute?: number;
  durationMinutes?: number;
  allDay?: boolean;
  location: string;
  description: string;
  organizerName: string;
  attendees: GoogleCalendarAttendee[];
  myRsvp?: RsvpStatus;
  milestoneDays?: number;
  fellowship?: UnifiedCalendarEvent['fellowship'];
}): UnifiedCalendarEvent {
  const maxDay = new Date(params.year, params.monthIndex + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, params.day), maxDay);
  const dateKey = formatDateKey(params.year, params.monthIndex, safeDay);

  if (params.allDay) {
    return {
      id: params.id,
      source: 'dryground',
      title: params.title,
      category: params.category,
      house: params.house,
      dateKey,
      startIso: `${dateKey}T09:00:00`,
      endIso: `${dateKey}T10:00:00`,
      allDay: true,
      timeLabel: 'All Day Milestone',
      location: params.location,
      description: params.description,
      organizerName: params.organizerName,
      attendees: params.attendees,
      myRsvp: params.myRsvp ?? 'accepted',
      milestoneDays: params.milestoneDays,
      fellowship: params.fellowship,
    };
  }

  const startMin = params.startMinute ?? 0;
  const dur = params.durationMinutes ?? 60;
  const startDate = new Date(params.year, params.monthIndex, safeDay, params.startHour, startMin);
  const endDate = new Date(startDate.getTime() + dur * 60 * 1000);
  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return {
    id: params.id,
    source: 'dryground',
    title: params.title,
    category: params.category,
    house: params.house,
    dateKey,
    startIso: startDate.toISOString(),
    endIso: endDate.toISOString(),
    allDay: false,
    timeLabel: `${fmt(startDate)} – ${fmt(endDate)}`,
    location: params.location,
    description: params.description,
    organizerName: params.organizerName,
    attendees: params.attendees,
    myRsvp: params.myRsvp ?? 'needsAction',
    milestoneDays: params.milestoneDays,
    fellowship: params.fellowship,
  };
}

/**
 * Generates deterministic, month-grounded Dry Ground Nashville house events,
 * recovery meetings (NA/AA/CA), and resident sobriety milestones for the viewed month.
 */
export function buildSeedDryGroundEvents(
  year: number,
  monthIndex: number
): UnifiedCalendarEvent[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const events: UnifiedCalendarEvent[] = [];

  for (let day = 1; day <= daysInMonth; day += 1) {
    const weekday = new Date(year, monthIndex, day).getDay();

    // Sundays: Creekside mandatory weekly house business meeting
    if (weekday === 0) {
      events.push(
        makeLocalEvent({
          id: `dg-creekside-sun-${year}-${monthIndex}-${day}`,
          title: 'Creekside Sunday Business Meeting & Slip Turn-In',
          category: 'house',
          house: 'Creekside',
          year,
          monthIndex,
          day,
          startHour: 18,
          durationMinutes: 60,
          location: 'Creekside House · 3913 Creekside Dr, Nashville, TN',
          description:
            'Mandatory weekly house business meeting. Bring 5 chair-signed meeting slips, review weekly chore assignments, and coordinate rides for the coming week.',
          organizerName: 'Marcus Thorne (House Manager)',
          fellowship: 'House',
          myRsvp: 'accepted',
          attendees: [
            { email: 'marcus.thorne@dryground.org', displayName: 'Marcus Thorne', responseStatus: 'accepted', organizer: true },
            { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'accepted', self: true },
            { email: 'ben.r@dryground.org', displayName: 'Ben R.', responseStatus: 'accepted' },
            { email: 'tyler.m@dryground.org', displayName: 'Tyler M.', responseStatus: 'tentative' },
          ],
        })
      );
    }

    // Mondays: Whitaker weekly house meeting & curfew review
    if (weekday === 1 && (day <= 14 || day >= 22)) {
      events.push(
        makeLocalEvent({
          id: `dg-whitaker-mon-${year}-${monthIndex}-${day}`,
          title: 'Whitaker House Meeting & Curfew Review',
          category: 'house',
          house: 'Whitaker',
          year,
          monthIndex,
          day,
          startHour: 19,
          durationMinutes: 60,
          location: 'Whitaker House · 5169 Whitaker Dr, Nashville, TN',
          description:
            'Weekly Whitaker community check-in, maintenance walkthrough, room inspection notes, and overnight pass approvals.',
          organizerName: 'Devon Brooks (House Lead)',
          fellowship: 'House',
          myRsvp: 'needsAction',
          attendees: [
            { email: 'devon.brooks@dryground.org', displayName: 'Devon Brooks', responseStatus: 'accepted', organizer: true },
            { email: 'sam.k@dryground.org', displayName: 'Sam K.', responseStatus: 'accepted' },
            { email: 'chris.w@dryground.org', displayName: 'Chris W.', responseStatus: 'needsAction' },
          ],
        })
      );
    }

    // Tuesdays: AA Midtown Big Book Study
    if (weekday === 2) {
      events.push(
        makeLocalEvent({
          id: `dg-aa-midtown-${year}-${monthIndex}-${day}`,
          title: 'AA — Midtown Big Book & Step Study',
          category: 'meeting',
          house: 'All Houses',
          year,
          monthIndex,
          day,
          startHour: 19,
          durationMinutes: 60,
          location: '1234 Music Row Ave, Nashville, TN 37212',
          description:
            'Open AA Big Book study welcoming Dry Ground residents. Carpool leaves Creekside at 6:35 PM (3 seats open via House Ride Board).',
          organizerName: 'AA Midtown Group',
          fellowship: 'AA',
          myRsvp: 'tentative',
          attendees: [
            { email: 'jon.boucher@dryground.org', displayName: 'Jon Boucher', responseStatus: 'accepted' },
            { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'tentative', self: true },
          ],
        })
      );
    }

    // Wednesdays: Benzing Mid-Week Check-in
    if (weekday === 3 && (day <= 15 || day >= 23)) {
      events.push(
        makeLocalEvent({
          id: `dg-benzing-wed-${year}-${monthIndex}-${day}`,
          title: 'Benzing Mid-Week Accountability & Chores',
          category: 'house',
          house: 'Benzing',
          year,
          monthIndex,
          day,
          startHour: 19,
          durationMinutes: 60,
          location: 'Benzing House · 83 Benzing Rd, Nashville, TN',
          description:
            'Mid-week house check-in, grocery & supplies review, and sponsor progress sharing for Benzing residents.',
          organizerName: 'Jon Boucher (Founder)',
          fellowship: 'House',
          myRsvp: 'needsAction',
          attendees: [
            { email: 'jon.boucher@dryground.org', displayName: 'Jon Boucher', responseStatus: 'accepted', organizer: true },
            { email: 'marcus.vance@dryground.org', displayName: 'Marcus Vance', responseStatus: 'accepted' },
          ],
        })
      );
    }

    // Thursdays: NA Recovery Together (Thompson Ln)
    if (weekday === 4) {
      events.push(
        makeLocalEvent({
          id: `dg-na-thompson-${year}-${monthIndex}-${day}`,
          title: 'NA — Recovery Together (Thompson Ln)',
          category: 'meeting',
          house: 'All Houses',
          year,
          monthIndex,
          day,
          startHour: 19,
          startMinute: 30,
          durationMinutes: 75,
          location: '890 Thompson Ln, Nashville, TN 37204',
          description:
            'High-energy Nashville NA literature and speaker meeting. Chair signatures available immediately after closing serenity prayer.',
          organizerName: 'NA Middle Tennessee Area',
          fellowship: 'NA',
          myRsvp: 'accepted',
          attendees: [
            { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'accepted', self: true },
            { email: 'ben.r@dryground.org', displayName: 'Ben R.', responseStatus: 'accepted' },
            { email: 'dave.miller@dryground.org', displayName: 'Dave Miller', responseStatus: 'accepted' },
          ],
        })
      );
    }

    // Saturdays: CA Freedom Group (Antioch)
    if (weekday === 6 && day <= 21) {
      events.push(
        makeLocalEvent({
          id: `dg-ca-freedom-${year}-${monthIndex}-${day}`,
          title: 'CA — Freedom Group Saturday Speaker',
          category: 'meeting',
          house: 'All Houses',
          year,
          monthIndex,
          day,
          startHour: 18,
          durationMinutes: 60,
          location: '5260 Hickory Hollow Pkwy, Antioch, TN 37013',
          description:
            'Weekly Cocaine Anonymous speaker meeting close to Whitaker and Benzing houses. Open to all 12-step fellows.',
          organizerName: 'CA Freedom Group',
          fellowship: 'CA',
          myRsvp: 'needsAction',
          attendees: [
            { email: 'robert.chen@dryground.org', displayName: 'Robert Chen', responseStatus: 'accepted' },
          ],
        })
      );
    }
  }

  // Monthly Recovery Milestones (Medallions & Clean-Time Celebrations)
  events.push(
    makeLocalEvent({
      id: `dg-milestone-jordan-${year}-${monthIndex}`,
      title: 'Recovery Milestone: Jordan Davis — 60 Days Clean Medallion',
      category: 'milestone',
      house: 'Creekside',
      year,
      monthIndex,
      day: 6,
      startHour: 19,
      allDay: true,
      milestoneDays: 60,
      location: 'Creekside House & NA Thompson Ln Medallion Night',
      description:
        'Celebrating 60 consecutive days of recovery! Medallion presentation during Thursday NA Recovery Together followed by Creekside house dinner.',
      organizerName: 'Dry Ground Brotherhood',
      myRsvp: 'accepted',
      attendees: [
        { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'accepted', self: true },
        { email: 'jon.boucher@dryground.org', displayName: 'Jon Boucher', responseStatus: 'accepted' },
        { email: 'marcus.thorne@dryground.org', displayName: 'Marcus Thorne', responseStatus: 'accepted' },
      ],
    }),
    makeLocalEvent({
      id: `dg-milestone-ben-${year}-${monthIndex}`,
      title: 'Recovery Milestone: Ben R. — 90 Days Clean Chip',
      category: 'milestone',
      house: 'Creekside',
      year,
      monthIndex,
      day: 14,
      startHour: 18,
      allDay: true,
      milestoneDays: 90,
      location: 'All 3 Houses · Creekside Courtyard Fellowship Dinner',
      description:
        'Ben completes 90 meetings in 90 days and earns his 90-day red keytag. All three Nashville houses invited for celebration dinner at 6:00 PM.',
      organizerName: 'Dry Ground Brotherhood',
      myRsvp: 'accepted',
      attendees: [
        { email: 'ben.r@dryground.org', displayName: 'Ben R.', responseStatus: 'accepted' },
        { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'accepted', self: true },
      ],
    }),
    makeLocalEvent({
      id: `dg-milestone-sam-${year}-${monthIndex}`,
      title: 'Recovery Milestone: Sam K. — 6 Months Sobriety Anniversary',
      category: 'milestone',
      house: 'Whitaker',
      year,
      monthIndex,
      day: 24,
      startHour: 19,
      allDay: true,
      milestoneDays: 180,
      location: 'Whitaker House · 5169 Whitaker Dr, Nashville, TN',
      description:
        'Half-year milestone celebration and gratitude share circle hosted at Whitaker House.',
      organizerName: 'Whitaker House Community',
      myRsvp: 'needsAction',
      attendees: [
        { email: 'sam.k@dryground.org', displayName: 'Sam K.', responseStatus: 'accepted' },
        { email: 'devon.brooks@dryground.org', displayName: 'Devon Brooks', responseStatus: 'accepted' },
      ],
    }),
    makeLocalEvent({
      id: `dg-milestone-founder-${year}-${monthIndex}`,
      title: 'Recovery Milestone: All-House Step 4 & Medallion Night',
      category: 'milestone',
      house: 'All Houses',
      year,
      monthIndex,
      day: 30,
      startHour: 18,
      durationMinutes: 90,
      location: 'Creekside House · 3913 Creekside Dr, Nashville, TN',
      description:
        'End-of-month multi-house medallion night recognizing every resident celebrating 30, 60, 90 days, 6 months, or 1+ years clean.',
      organizerName: 'Jon Boucher & House Managers',
      myRsvp: 'accepted',
      attendees: [
        { email: 'jon.boucher@dryground.org', displayName: 'Jon Boucher', responseStatus: 'accepted', organizer: true },
        { email: 'marcus.thorne@dryground.org', displayName: 'Marcus Thorne', responseStatus: 'accepted' },
        { email: 'jordan.davis@dryground.org', displayName: 'Jordan Davis', responseStatus: 'accepted', self: true },
      ],
    })
  );

  return events.sort((a, b) => a.startIso.localeCompare(b.startIso));
}

export function mergeGoogleAndSeedEvents(
  googleEvents: UnifiedCalendarEvent[],
  seedEvents: UnifiedCalendarEvent[]
): UnifiedCalendarEvent[] {
  const seenKey = new Set<string>();
  const merged: UnifiedCalendarEvent[] = [];

  for (const ev of googleEvents) {
    const dedupe = `${ev.dateKey}::${ev.title.trim().toLowerCase()}`;
    seenKey.add(dedupe);
    merged.push(ev);
  }

  for (const ev of seedEvents) {
    const dedupe = `${ev.dateKey}::${ev.title.trim().toLowerCase()}`;
    if (!seenKey.has(dedupe)) {
      merged.push(ev);
    }
  }

  return merged.sort((a, b) => a.startIso.localeCompare(b.startIso));
}

export function filterCalendarEvents(
  events: UnifiedCalendarEvent[],
  options: {
    category: 'all' | CalendarEventCategory;
    house: DryGroundHouseFilter;
    searchQuery: string;
  }
): UnifiedCalendarEvent[] {
  const q = options.searchQuery.trim().toLowerCase();
  return events.filter((ev) => {
    if (options.category !== 'all' && ev.category !== options.category) {
      return false;
    }
    if (
      options.house !== 'All Houses' &&
      ev.house !== 'All Houses' &&
      ev.house !== options.house
    ) {
      return false;
    }
    if (q) {
      const hay = `${ev.title} ${ev.location} ${ev.description} ${ev.organizerName} ${ev.house}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function groupEventsByDateKey(
  events: UnifiedCalendarEvent[]
): Record<string, UnifiedCalendarEvent[]> {
  const map: Record<string, UnifiedCalendarEvent[]> = {};
  for (const ev of events) {
    if (!map[ev.dateKey]) {
      map[ev.dateKey] = [];
    }
    map[ev.dateKey].push(ev);
  }
  return map;
}

export function formatRsvpLabel(status: RsvpStatus): string {
  switch (status) {
    case 'accepted':
      return 'Going';
    case 'tentative':
      return 'Maybe';
    case 'declined':
      return 'Declined';
    default:
      return 'No Response';
  }
}
