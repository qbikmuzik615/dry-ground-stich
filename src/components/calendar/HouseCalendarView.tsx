import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  HelpCircle,
  Home,
  List,
  LayoutGrid,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Users,
  Video,
  X,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  createGoogleCalendarEvent,
  listCalendarEventsInRange,
  rsvpGoogleCalendarEvent,
  type GoogleCalendarEvent,
} from '../../lib/workspaceSuiteApi';
import {
  buildMonthGrid,
  buildSeedDryGroundEvents,
  buildUpdatedAttendeesForRsvp,
  filterCalendarEvents,
  formatDateKey,
  formatRsvpLabel,
  getMonthRangeIso,
  groupEventsByDateKey,
  mapGoogleEventToUnified,
  mergeGoogleAndSeedEvents,
  type CalendarEventCategory,
  type DryGroundHouseFilter,
  type RsvpStatus,
  type UnifiedCalendarEvent,
} from '../../utils/calendarLogic';

interface HouseCalendarViewProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const CATEGORY_META: Record<
  CalendarEventCategory,
  {
    label: string;
    shortLabel: string;
    chipClass: string;
    textClass: string;
  }
> = {
  house: {
    label: 'House Event',
    shortLabel: 'House',
    chipClass: 'bg-emerald-900/10 text-[#102E24] hover:bg-emerald-900/15',
    textClass: 'text-[#102E24]',
  },
  meeting: {
    label: 'Recovery Meeting',
    shortLabel: 'Meeting',
    chipClass: 'bg-sky-900/10 text-sky-950 hover:bg-sky-900/15',
    textClass: 'text-sky-900',
  },
  milestone: {
    label: 'Recovery Milestone',
    shortLabel: 'Milestone',
    chipClass: 'bg-amber-900/12 text-amber-950 hover:bg-amber-900/20',
    textClass: 'text-amber-800',
  },
};

export const HouseCalendarView: React.FC<HouseCalendarViewProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { showToast, recordWorkspaceExport, logAttendance } = useApp();
  const { user, googleAccessToken } = useAuth();

  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');

  const [categoryFilter, setCategoryFilter] = useState<'all' | CalendarEventCategory>('all');
  const [houseFilter, setHouseFilter] = useState<DryGroundHouseFilter>('All Houses');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    formatDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const [googleEvents, setGoogleEvents] = useState<UnifiedCalendarEvent[]>([]);
  const [localRsvps, setLocalRsvps] = useState<Record<string, RsvpStatus>>({});
  const [syncedSeedIds, setSyncedSeedIds] = useState<Record<string, UnifiedCalendarEvent>>({});
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Add Event modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CalendarEventCategory>('house');
  const [newHouse, setNewHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing' | 'All Houses'>(
    'Creekside'
  );
  const [newDate, setNewDate] = useState(
    formatDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );
  const [newTime, setNewTime] = useState('19:00');
  const [newLocation, setNewLocation] = useState('Creekside House (3913 Creekside Dr, Nashville, TN)');
  const [newDescription, setNewDescription] = useState('');
  const [newIncludeMeet, setNewIncludeMeet] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchMonthFromGoogle = useCallback(async () => {
    if (!googleAccessToken) return;
    setLoadingEvents(true);
    try {
      const { timeMin, timeMax } = getMonthRangeIso(viewYear, viewMonth);
      const raw: GoogleCalendarEvent[] = await listCalendarEventsInRange(
        googleAccessToken,
        timeMin,
        timeMax,
        60
      );
      setGoogleEvents(raw.map((ev) => mapGoogleEventToUnified(ev, user?.email)));
    } catch (err) {
      onApiError(err);
    } finally {
      setLoadingEvents(false);
    }
  }, [googleAccessToken, viewYear, viewMonth, user?.email, onApiError]);

  useEffect(() => {
    if (googleAccessToken) {
      void fetchMonthFromGoogle();
    } else {
      setGoogleEvents([]);
    }
  }, [googleAccessToken, fetchMonthFromGoogle]);

  const seedEvents = useMemo(
    () => buildSeedDryGroundEvents(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const allEvents = useMemo(() => {
    const hydratedSeeds = seedEvents.map((ev) => {
      const synced = syncedSeedIds[ev.id];
      if (synced) return synced;
      const overrideRsvp = localRsvps[ev.id];
      if (!overrideRsvp) return ev;
      const updatedAttendees = buildUpdatedAttendeesForRsvp(
        ev.attendees,
        user?.email || 'jordan.davis@dryground.org',
        overrideRsvp
      );
      return {
        ...ev,
        myRsvp: overrideRsvp,
        attendees: updatedAttendees,
      };
    });

    const hydratedGoogle = googleEvents.map((ev) => {
      const overrideRsvp = localRsvps[ev.id];
      if (!overrideRsvp) return ev;
      return {
        ...ev,
        myRsvp: overrideRsvp,
        attendees: buildUpdatedAttendeesForRsvp(
          ev.attendees,
          user?.email || 'resident@dryground.org',
          overrideRsvp
        ),
      };
    });

    return mergeGoogleAndSeedEvents(hydratedGoogle, hydratedSeeds);
  }, [seedEvents, googleEvents, localRsvps, syncedSeedIds, user?.email]);

  const filteredEvents = useMemo(
    () =>
      filterCalendarEvents(allEvents, {
        category: categoryFilter,
        house: houseFilter,
        searchQuery,
      }),
    [allEvents, categoryFilter, houseFilter, searchQuery]
  );

  const eventsByDate = useMemo(
    () => groupEventsByDateKey(filteredEvents),
    [filteredEvents]
  );

  const monthCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const selectedEvent = useMemo(() => {
    if (selectedEventId) {
      const found = filteredEvents.find((e) => e.id === selectedEventId);
      if (found) return found;
    }
    const onDate = eventsByDate[selectedDateKey];
    if (onDate && onDate.length > 0) return onDate[0];
    return filteredEvents[0] ?? null;
  }, [selectedEventId, filteredEvents, eventsByDate, selectedDateKey]);

  const monthLabel = useMemo(
    () =>
      new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
        month: 'long',
        year: 'numeric',
      }),
    [viewYear, viewMonth]
  );

  const categoryCounts = useMemo(() => {
    let house = 0;
    let meeting = 0;
    let milestone = 0;
    for (const ev of allEvents) {
      if (ev.category === 'house') house += 1;
      else if (ev.category === 'meeting') meeting += 1;
      else milestone += 1;
    }
    return { total: allEvents.length, house, meeting, milestone };
  }, [allEvents]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedEventId(null);
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedEventId(null);
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(formatDateKey(now.getFullYear(), now.getMonth(), now.getDate()));
    setSelectedEventId(null);
  };

  const handleRsvp = (event: UnifiedCalendarEvent, status: RsvpStatus) => {
    const email = user?.email || 'jordan.davis@dryground.org';
    const nextAttendees = buildUpdatedAttendeesForRsvp(event.attendees, email, status);

    if (event.source === 'google' && event.googleEventId && googleAccessToken) {
      onRequireConfirm({
        title: `Update RSVP to "${formatRsvpLabel(status)}" on Google Calendar?`,
        description:
          'Sends a live PATCH request to Google Calendar API to update your attendee response status on this event.',
        targetName: event.title,
        confirmLabel: `Confirm ${formatRsvpLabel(status)}`,
        onConfirm: async () => {
          try {
            const updated = await rsvpGoogleCalendarEvent(
              googleAccessToken,
              event.googleEventId!,
              nextAttendees
            );
            const mapped = mapGoogleEventToUnified(updated, user?.email);
            setGoogleEvents((prev) =>
              prev.map((item) => (item.googleEventId === event.googleEventId ? mapped : item))
            );
            setLocalRsvps((prev) => ({ ...prev, [event.id]: status }));
            recordWorkspaceExport({
              provider: 'google_calendar',
              fileId: updated.id,
              fileName: `RSVP (${formatRsvpLabel(status)}): ${event.title}`,
              webViewLink: updated.htmlLink || 'https://calendar.google.com',
              exportType: 'Calendar RSVP',
              rowCount: 1,
            });
            showToast(`Google Calendar RSVP updated: ${formatRsvpLabel(status)}`);
          } catch (err) {
            onApiError(err);
          }
        },
      });
      return;
    }

    // Local RSVP update works immediately without sign-in
    setLocalRsvps((prev) => ({ ...prev, [event.id]: status }));
    showToast(`RSVP saved: ${formatRsvpLabel(status)} for ${event.title}`);
  };

  const handleSyncSeedToGoogleCalendar = (event: UnifiedCalendarEvent) => {
    if (!googleAccessToken) {
      showToast('Sign in with Google above to sync this event to Google Calendar.');
      return;
    }

    onRequireConfirm({
      title: 'Sync Event to Google Calendar?',
      description:
        'Adds this Dry Ground schedule item to your primary Google Calendar with a Google Meet room link so you can receive reminders and manage RSVPs live.',
      targetName: `${event.title} (${event.dateKey})`,
      confirmLabel: 'Sync to Google Calendar',
      onConfirm: async () => {
        try {
          const created = await createGoogleCalendarEvent(googleAccessToken, {
            summary: event.title,
            description: event.description,
            location: event.location,
            startIso: event.startIso,
            endIso: event.endIso,
            attendeeEmails: user?.email ? [user.email] : [],
            includeGoogleMeet: event.category === 'house',
          });
          const mapped = mapGoogleEventToUnified(created, user?.email);
          setSyncedSeedIds((prev) => ({ ...prev, [event.id]: mapped }));
          setGoogleEvents((prev) => [...prev, mapped]);
          setSelectedEventId(mapped.id);
          recordWorkspaceExport({
            provider: 'google_calendar',
            fileId: created.id,
            fileName: created.summary || event.title,
            webViewLink: created.htmlLink || 'https://calendar.google.com',
            exportType: 'Calendar Event',
            rowCount: 1,
          });
          showToast('Synced to your Google Calendar');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleCreateNewEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError('Please enter an event title.');
      return;
    }
    if (!newDate) {
      setFormError('Please select a date.');
      return;
    }
    setFormError(null);

    const startDate = new Date(`${newDate}T${newTime || '19:00'}:00`);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
    const taggedTitle =
      newCategory === 'milestone' && !/milestone|medallion|clean|anniversary/i.test(newTitle)
        ? `Recovery Milestone: ${newTitle.trim()}`
        : newTitle.trim();

    if (!googleAccessToken) {
      // Allow adding locally to the schedule view if signed out so the form is never a dead end
      const localEv: UnifiedCalendarEvent = {
        id: `local-${Date.now()}`,
        source: 'dryground',
        title: taggedTitle,
        category: newCategory,
        house: newHouse,
        dateKey: newDate,
        startIso: startDate.toISOString(),
        endIso: endDate.toISOString(),
        timeLabel: `${startDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} – ${endDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
        location: newLocation.trim() || 'Nashville, TN',
        description:
          newDescription.trim() || 'Scheduled on the Dry Ground Recovery Calendar.',
        organizerName: user?.displayName || 'Jordan Davis',
        attendees: [
          {
            email: user?.email || 'jordan.davis@dryground.org',
            displayName: user?.displayName || 'Jordan Davis',
            responseStatus: 'accepted',
            self: true,
          },
        ],
        myRsvp: 'accepted',
      };
      setGoogleEvents((prev) => [...prev, localEv]);
      setSelectedDateKey(newDate);
      setSelectedEventId(localEv.id);
      setShowAddModal(false);
      setNewTitle('');
      setNewDescription('');
      showToast('Added to Dry Ground Calendar (sign in with Google to sync to Google Calendar)');
      return;
    }

    onRequireConfirm({
      title: 'Create Event on Google Calendar?',
      description: newIncludeMeet
        ? 'Creates this event on your primary Google Calendar and attaches a Google Meet link.'
        : 'Creates this event on your primary Google Calendar.',
      targetName: `${taggedTitle} (${newDate} at ${newTime})`,
      confirmLabel: 'Create Calendar Event',
      onConfirm: async () => {
        try {
          const created = await createGoogleCalendarEvent(googleAccessToken, {
            summary: taggedTitle,
            description:
              newDescription.trim() ||
              `Category: ${CATEGORY_META[newCategory].label} · House: ${newHouse}`,
            location: newLocation.trim() || 'Nashville, TN',
            startIso: startDate.toISOString(),
            endIso: endDate.toISOString(),
            attendeeEmails: user?.email ? [user.email] : [],
            includeGoogleMeet: newIncludeMeet,
          });
          const mapped = mapGoogleEventToUnified(created, user?.email);
          setGoogleEvents((prev) => [...prev, mapped]);
          setSelectedDateKey(mapped.dateKey);
          setSelectedEventId(mapped.id);
          setShowAddModal(false);
          setNewTitle('');
          setNewDescription('');
          recordWorkspaceExport({
            provider: 'google_calendar',
            fileId: created.id,
            fileName: mapped.title,
            webViewLink: created.htmlLink || 'https://calendar.google.com',
            exportType: 'Calendar Event',
            rowCount: 1,
          });
          showToast(`Scheduled on Google Calendar: ${mapped.title}`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleLogMeetingAttendance = (event: UnifiedCalendarEvent) => {
    logAttendance({
      fellowship: event.fellowship || 'NA',
      meetingName: event.title,
      address: event.location,
      chairInitials: 'GC',
    });
    showToast(`Logged meeting attendance for ${event.title}`);
  };

  const goingCount = selectedEvent
    ? selectedEvent.attendees.filter((a) => a.responseStatus === 'accepted').length
    : 0;

  return (
    <div className="space-y-4">
      {/* Toolbar: Month Controls, Category Filters, House Filter, Search & View Toggle */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Month Navigation */}
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[#102E24] tracking-tight tabular-nums min-w-[164px]">
              {monthLabel}
            </h2>
            <div className="inline-flex items-center rounded-xl border border-stone-200 bg-[#FAF8F4] p-0.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="p-1.5 rounded-lg text-stone-700 hover:bg-white hover:text-[#102E24] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleJumpToday}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-stone-700 hover:bg-white hover:text-[#102E24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="p-1.5 rounded-lg text-stone-700 hover:bg-white hover:text-[#102E24] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => void fetchMonthFromGoogle()}
              disabled={!googleAccessToken || loadingEvents}
              title={
                googleAccessToken
                  ? 'Refresh live events from Google Calendar'
                  : 'Sign in with Google to sync live Calendar events'
              }
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-45 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingEvents ? 'animate-spin' : ''}`} />
              <span>{googleAccessToken ? 'Sync Calendar' : 'Offline Schedule'}</span>
            </button>
          </div>

          {/* Right Controls: View Switch + Add Event */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Calendar display view"
              className="inline-flex items-center rounded-xl bg-[#F4F1EA] p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('month')}
                aria-pressed={viewMode === 'month'}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  viewMode === 'month'
                    ? 'bg-white text-[#102E24] shadow-sm'
                    : 'text-stone-600 hover:text-[#102E24]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Month</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('agenda')}
                aria-pressed={viewMode === 'agenda'}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  viewMode === 'agenda'
                    ? 'bg-white text-[#102E24] shadow-sm'
                    : 'text-stone-600 hover:text-[#102E24]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Agenda</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setNewDate(selectedDateKey);
                setFormError(null);
                setShowAddModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#102E24] hover:bg-[#194536] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Filter Row: Category Segmented Bar + House Select + Search */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-stone-100">
          <div
            role="group"
            aria-label="Event category filter"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F4F1EA]"
          >
            {(
              [
                { id: 'all', label: `All (${categoryCounts.total})` },
                { id: 'house', label: `House Events (${categoryCounts.house})` },
                { id: 'meeting', label: `Meetings (${categoryCounts.meeting})` },
                { id: 'milestone', label: `Milestones (${categoryCounts.milestone})` },
              ] as const
            ).map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#102E24] text-white'
                      : 'text-stone-600 hover:text-[#102E24] hover:bg-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
            <select
              aria-label="Filter by house"
              value={houseFilter}
              onChange={(e) => setHouseFilter(e.target.value as DryGroundHouseFilter)}
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="All Houses">All 3 Houses</option>
              <option value="Creekside">Creekside House</option>
              <option value="Whitaker">Whitaker House</option>
              <option value="Benzing">Benzing House</option>
            </select>

            <div className="relative min-w-[180px] max-w-[240px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search calendar events"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events or places..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Calendar Grid / Agenda (left) + Selected Event Details & RSVP (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left 8 Columns: Month Grid or Agenda List */}
        <section
          aria-label="House and Recovery Schedule"
          className="xl:col-span-8 bg-white rounded-2xl border border-stone-200 overflow-hidden"
        >
          {viewMode === 'month' ? (
            <div>
              {/* Weekday Header */}
              <div className="grid grid-cols-7 border-b border-stone-200 bg-[#FAF8F4]">
                {WEEKDAYS.map((dayName) => (
                  <div
                    key={dayName}
                    className="py-2 px-2 text-center text-[11px] font-semibold text-stone-500"
                  >
                    {dayName}
                  </div>
                ))}
              </div>

              {/* Calendar Day Cells */}
              <div className="grid grid-cols-7 divide-x divide-y divide-stone-100">
                {monthCells.map((cell) => {
                  const dayEvents = eventsByDate[cell.dateKey] ?? [];
                  const isSelectedDay = cell.dateKey === selectedDateKey;

                  return (
                    <div
                      key={cell.dateKey}
                      onClick={() => {
                        setSelectedDateKey(cell.dateKey);
                        if (dayEvents.length > 0) {
                          setSelectedEventId(dayEvents[0].id);
                        }
                      }}
                      className={`min-h-[96px] p-1.5 flex flex-col gap-1 transition-colors cursor-pointer ${
                        !cell.isCurrentMonth
                          ? 'bg-stone-50/70 text-stone-400'
                          : isSelectedDay
                            ? 'bg-emerald-50/60'
                            : 'bg-white hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex items-center justify-between px-0.5">
                        <button
                          type="button"
                          aria-label={`Select ${cell.dateKey}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDateKey(cell.dateKey);
                            if (dayEvents.length > 0) {
                              setSelectedEventId(dayEvents[0].id);
                            }
                          }}
                          className={`w-6 h-6 rounded-full text-[11px] font-semibold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                            cell.isToday
                              ? 'bg-[#102E24] text-white'
                              : isSelectedDay
                                ? 'bg-emerald-900/15 text-[#102E24]'
                                : cell.isCurrentMonth
                                  ? 'text-slate-700 hover:bg-stone-100'
                                  : 'text-stone-400'
                          }`}
                        >
                          {cell.day}
                        </button>
                        {dayEvents.length > 2 && (
                          <span className="text-[10px] font-medium text-stone-400 tabular-nums">
                            +{dayEvents.length - 2}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 flex-1 min-w-0">
                        {dayEvents.slice(0, 2).map((ev) => {
                          const isSelectedEvent = selectedEvent?.id === ev.id;
                          const cat = CATEGORY_META[ev.category];
                          return (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDateKey(cell.dateKey);
                                setSelectedEventId(ev.id);
                              }}
                              className={`w-full text-left px-1.5 py-1 rounded-md text-[10px] font-medium leading-tight truncate transition-colors cursor-pointer ${
                                isSelectedEvent
                                  ? 'bg-[#102E24] text-white'
                                  : cat.chipClass
                              }`}
                            >
                              {ev.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Clean Legend Footer (Unboxed metadata) */}
              <div className="px-4 py-2.5 border-t border-stone-200 bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-600">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold text-[#102E24]">House Event</span>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="font-semibold text-sky-900">Recovery Meeting (AA/NA/CA)</span>
                  <span aria-hidden="true" className="text-stone-300">·</span>
                  <span className="font-semibold text-amber-800">Recovery Milestone</span>
                </div>
                <span className="tabular-nums text-stone-500">
                  {filteredEvents.length} events shown
                </span>
              </div>
            </div>
          ) : (
            /* Agenda List View */
            <div className="divide-y divide-stone-100 max-h-[560px] overflow-y-auto">
              {filteredEvents.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-slate-800">
                    No events match your current filters
                  </p>
                  <p className="text-xs text-stone-500">
                    Clear your search or switch categories to view house meetings, NA/AA fellowships, and recovery milestones.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryFilter('all');
                      setHouseFilter('All Houses');
                      setSearchQuery('');
                    }}
                    className="mt-2 px-3.5 py-1.5 rounded-xl bg-[#102E24] text-white text-xs font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                filteredEvents.map((ev) => {
                  const isSelected = selectedEvent?.id === ev.id;
                  const cat = CATEGORY_META[ev.category];
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        setSelectedDateKey(ev.dateKey);
                        setSelectedEventId(ev.id);
                      }}
                      className={`w-full text-left px-4 py-3 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-emerald-50/70' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500 tabular-nums">
                          <span className={`font-semibold ${cat.textClass}`}>{cat.label}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ev.dateKey}</span>
                          <span aria-hidden="true">·</span>
                          <span>{ev.timeLabel}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 truncate">{ev.title}</p>
                        <p className="text-xs text-stone-500 truncate">
                          {ev.house} · {ev.location}
                        </p>
                      </div>
                      <div className="text-right shrink-0 space-y-0.5">
                        <p className="text-[11px] font-semibold text-[#102E24] whitespace-nowrap">
                          {formatRsvpLabel(ev.myRsvp)}
                        </p>
                        <p className="text-[10px] text-stone-400 whitespace-nowrap">
                          {ev.source === 'google' ? 'Google Calendar' : 'Dry Ground'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </section>

        {/* Right 4 Columns: Event Details & Live RSVP Panel */}
        <aside
          aria-label="Selected Event Details and RSVP"
          className="xl:col-span-4 bg-white rounded-2xl border border-stone-200 p-4 space-y-4"
        >
          {selectedEvent ? (
            <>
              {/* Header */}
              <div className="space-y-1.5 pb-3 border-b border-stone-100">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-stone-500">
                  <span
                    className={`font-semibold whitespace-nowrap ${CATEGORY_META[selectedEvent.category].textClass}`}
                  >
                    {CATEGORY_META[selectedEvent.category].label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{selectedEvent.house}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {selectedEvent.source === 'google' ? 'Google Calendar' : 'House Schedule'}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#102E24] leading-snug text-balance">
                  {selectedEvent.title}
                </h3>
              </div>

              {/* Key Schedule Metadata */}
              <div className="space-y-2 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  <div className="tabular-nums">
                    <p className="font-semibold text-slate-900">{selectedEvent.dateKey}</p>
                    <p className="text-stone-500">{selectedEvent.timeLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{selectedEvent.location}</p>
                </div>
                <div className="flex items-start gap-2">
                  {selectedEvent.category === 'milestone' ? (
                    <Award className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  ) : (
                    <Home className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                  )}
                  <p className="text-stone-600">
                    Hosted by <span className="font-semibold text-slate-800">{selectedEvent.organizerName}</span>
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="pt-3 border-t border-stone-100 space-y-1">
                <p className="text-xs font-semibold text-stone-500">Details</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {selectedEvent.description}
                </p>
              </div>

              {/* RSVP Controls */}
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">Your RSVP</span>
                  <span className="font-semibold text-[#102E24] tabular-nums">
                    Status: {formatRsvpLabel(selectedEvent.myRsvp)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="RSVP Response">
                  {(
                    [
                      { status: 'accepted', label: 'Going', icon: Check },
                      { status: 'tentative', label: 'Maybe', icon: HelpCircle },
                      { status: 'declined', label: 'Decline', icon: X },
                    ] as const
                  ).map(({ status, label, icon: Icon }) => {
                    const active = selectedEvent.myRsvp === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleRsvp(selectedEvent, status)}
                        aria-pressed={active}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? status === 'declined'
                              ? 'bg-rose-700 text-white'
                              : 'bg-[#102E24] text-white'
                            : 'border border-stone-200 bg-[#FAF8F4] text-slate-700 hover:bg-stone-100'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons (Google Meet, Sync to Google Calendar, Log Attendance Slip) */}
              <div className="pt-3 border-t border-stone-100 flex flex-wrap gap-2">
                {selectedEvent.hangoutLink && (
                  <a
                    href={selectedEvent.hangoutLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Join Google Meet</span>
                  </a>
                )}

                {selectedEvent.source === 'dryground' ? (
                  <button
                    type="button"
                    onClick={() => handleSyncSeedToGoogleCalendar(selectedEvent)}
                    className="flex-1 py-2 px-3 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-[#102E24] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>Save to Google Calendar</span>
                  </button>
                ) : (
                  selectedEvent.htmlLink && (
                    <a
                      href={selectedEvent.htmlLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-[#102E24] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in Calendar</span>
                    </a>
                  )
                )}

                {selectedEvent.category === 'meeting' && (
                  <button
                    type="button"
                    onClick={() => handleLogMeetingAttendance(selectedEvent)}
                    className="w-full py-2 px-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Log Chair-Signed Meeting Slip</span>
                  </button>
                )}
              </div>

              {/* Attendees List */}
              <div className="pt-3 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-600 inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-400" />
                    <span>Attendees ({selectedEvent.attendees.length})</span>
                  </span>
                  <span className="text-stone-500 tabular-nums">{goingCount} going</span>
                </div>
                {selectedEvent.attendees.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No attendees listed yet — RSVP above to add yourself.
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                    {selectedEvent.attendees.map((att) => (
                      <li
                        key={att.email}
                        className="flex items-center justify-between gap-2 text-xs py-1 border-b border-stone-100 last:border-b-0"
                      >
                        <span className="text-slate-800 font-medium truncate">
                          {att.displayName || att.email}
                          {att.self ? ' (You)' : ''}
                        </span>
                        <span className="text-[11px] text-stone-500 shrink-0">
                          {formatRsvpLabel(att.responseStatus ?? 'needsAction')}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Other Events on the Selected Day */}
              {(eventsByDate[selectedDateKey]?.length ?? 0) > 1 && (
                <div className="pt-3 border-t border-stone-100 space-y-1.5">
                  <p className="text-[11px] font-semibold text-stone-500 tabular-nums">
                    Also on {selectedDateKey}
                  </p>
                  <div className="space-y-1">
                    {(eventsByDate[selectedDateKey] ?? [])
                      .filter((ev) => ev.id !== selectedEvent.id)
                      .map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEventId(ev.id)}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-stone-100 text-xs transition-colors cursor-pointer"
                        >
                          <p className="font-semibold text-slate-900 truncate">{ev.title}</p>
                          <p className="text-[11px] text-stone-500 tabular-nums">
                            {CATEGORY_META[ev.category].shortLabel} · {ev.timeLabel}
                          </p>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-10 text-center space-y-2">
              <CalendarIcon className="w-7 h-7 text-stone-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">Select a calendar event</p>
              <p className="text-xs text-stone-500">
                Pick any house meeting, NA/AA fellowship, or recovery milestone to view full details and RSVP.
              </p>
            </div>
          )}
        </aside>
      </div>

      {/* Add Event Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-cal-event-heading"
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200 shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="add-cal-event-heading" className="text-base font-bold text-[#102E24]">
                Schedule Calendar Event
              </h3>
              <button
                type="button"
                aria-label="Close schedule modal"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewEvent} className="space-y-3">
              <div>
                <label
                  htmlFor="new-cal-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Event Title
                </label>
                <input
                  id="new-cal-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Creekside 90-Day Medallion Dinner"
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="new-cal-category"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="new-cal-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CalendarEventCategory)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="house">House Event</option>
                    <option value="meeting">Recovery Meeting</option>
                    <option value="milestone">Recovery Milestone</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="new-cal-house"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    House
                  </label>
                  <select
                    id="new-cal-house"
                    value={newHouse}
                    onChange={(e) =>
                      setNewHouse(
                        e.target.value as 'Creekside' | 'Whitaker' | 'Benzing' | 'All Houses'
                      )
                    }
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="Creekside">Creekside House</option>
                    <option value="Whitaker">Whitaker House</option>
                    <option value="Benzing">Benzing House</option>
                    <option value="All Houses">All 3 Houses</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="new-cal-date"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Date
                  </label>
                  <input
                    id="new-cal-date"
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-cal-time"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Start Time
                  </label>
                  <input
                    id="new-cal-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-cal-location"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Location
                </label>
                <input
                  id="new-cal-location"
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="new-cal-desc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Notes &amp; Details
                </label>
                <textarea
                  id="new-cal-desc"
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Carpool info, chair slip notes, or celebration details..."
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newIncludeMeet}
                  onChange={(e) => setNewIncludeMeet(e.target.checked)}
                  className="rounded border-stone-300 text-emerald-700"
                />
                <span>Attach Google Meet link when synced to Google Calendar</span>
              </label>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#102E24] hover:bg-[#194536] text-white text-xs font-semibold cursor-pointer"
                >
                  {googleAccessToken ? 'Save to Google Calendar' : 'Add to Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
