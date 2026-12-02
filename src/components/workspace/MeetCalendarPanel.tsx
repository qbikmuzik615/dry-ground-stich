import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  ExternalLink,
  FileText,
  Mic,
  MicOff,
  RefreshCw,
  Sparkles,
  Video,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  buildMeetingMinutesPlainText,
  createGoogleCalendarEvent,
  createGoogleDocWithText,
  createGoogleTask,
  createInstantMeetSpace,
  ensureDryGroundTaskList,
  extractActionItemsFromMinutes,
  fetchMeetTranscriptText,
  listRecentMeetConferences,
  listUpcomingCalendarEvents,
  type GoogleCalendarEvent,
  type GoogleMeetConferenceRecord,
  type GoogleMeetSpace,
} from '../../lib/workspaceSuiteApi';

interface MeetCalendarPanelProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const MeetCalendarPanel: React.FC<MeetCalendarPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { navigate, showToast, recordWorkspaceExport } = useApp();
  const { googleAccessToken, apiFetch } = useAuth();

  // Calendar events
  const [events, setEvents] = useState<GoogleCalendarEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);

  // Schedule form
  const [eventTitle, setEventTitle] = useState('Creekside Sunday Business Meeting & Admin Check-In');
  const [eventHouse, setEventHouse] = useState('Creekside House (3913 Creekside Dr, Nashville, TN)');
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [eventStartTime, setEventStartTime] = useState('19:00');
  const [eventAttendees, setEventAttendees] = useState('');
  const [attachMeet, setAttachMeet] = useState(true);

  // Instant Meet + Conference Records
  const [instantMeet, setInstantMeet] = useState<GoogleMeetSpace | null>(null);
  const [conferences, setConferences] = useState<GoogleMeetConferenceRecord[]>([]);
  const [loadingConfs, setLoadingConfs] = useState(false);

  // Live Transcription & AI Minutes Studio
  const [meetingTitle, setMeetingTitle] = useState('Dry Ground Weekly House Business Meeting');
  const [meetingHouse, setMeetingHouse] = useState('Creekside');
  const [meetingAttendees, setMeetingAttendees] = useState('Marcus Thorne (House Mgr), Jordan Davis, Ben R.');
  const [transcript, setTranscript] = useState(
    'Marcus: Welcome everyone to Sunday Creekside house meeting. First item: please bring 5 chair-signed meeting slips by Sunday 6 PM.\n' +
      'Jordan: I can drive the 3-seat carpool from Creekside to Thursday 7 PM NA at Thompson Ln, and pick up two guys from Whitaker.\n' +
      'Ben: We are low on dish soap and 33-gallon kitchen trash bags. Also Tyler asked about scheduling his resume review with Marcus Tuesday at 4 PM.'
  );
  const [aiMinutes, setAiMinutes] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const loadCalendarAndMeet = async () => {
    if (!googleAccessToken) return;
    setLoadingEvents(true);
    setLoadingConfs(true);
    try {
      const [evList, confList] = await Promise.all([
        listUpcomingCalendarEvents(googleAccessToken, 10),
        listRecentMeetConferences(googleAccessToken).catch(() => []),
      ]);
      setEvents(evList);
      setConferences(confList);
    } catch (err) {
      onApiError(err);
    } finally {
      setLoadingEvents(false);
      setLoadingConfs(false);
    }
  };

  useEffect(() => {
    if (googleAccessToken) {
      void loadCalendarAndMeet();
    }
  }, [googleAccessToken]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleLiveTranscription = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      showToast('Live meeting capture paused');
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Live mic dictation is not supported in this browser — paste or fetch a Meet transcript below.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      let chunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          chunk += `${event.results[i][0].transcript.trim()} `;
        }
      }
      if (chunk.trim()) {
        setTranscript((prev) => `${prev.trim()}\n[Live Capture]: ${chunk.trim()}`);
      }
    };
    recognition.onerror = () => {
      setIsRecording(false);
    };
    recognition.onend = () => {
      setIsRecording(false);
    };
    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    showToast('Live house meeting transcription listening...');
  };

  const handleSummarizeMinutes = async () => {
    if (!transcript.trim()) {
      showToast('Add or capture meeting transcript text first.');
      return;
    }
    setSummarizing(true);
    try {
      const prompt = [
        `Summarize this Dry Ground Recovery house business meeting (${meetingTitle} — ${meetingHouse}) into:`,
        '1) A crisp 2-sentence Executive Summary',
        '2) Key Decisions',
        '3) Action Items as clear bullet points starting with "- " (include owner & timing where mentioned).',
        '',
        'TRANSCRIPT:',
        transcript.trim(),
      ].join('\n');

      const res = await apiFetch<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: prompt,
          mode: 'House Operations',
          history: [],
        }),
      });
      setAiMinutes(res.reply);
      showToast('Structured business meeting minutes generated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to summarize transcript right now.');
    } finally {
      setSummarizing(false);
    }
  };

  const handlePullMeetTranscript = async (recordName: string) => {
    if (!googleAccessToken) {
      showToast('Sign in with Google to read Google Meet transcripts.');
      return;
    }
    try {
      const text = await fetchMeetTranscriptText(googleAccessToken, recordName);
      if (!text) {
        showToast('No transcript entries stored for this conference yet (enable captions/transcripts in Meet).');
        return;
      }
      setTranscript(text);
      showToast('Loaded Google Meet transcript into Minutes Studio');
    } catch (err) {
      onApiError(err);
    }
  };

  const handleCreateInstantMeet = () => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create a live Google Meet room.');
      return;
    }
    onRequireConfirm({
      title: 'Create Virtual Admin Google Meet Room?',
      description:
        'Creates a new Google Meet conference space under your Google account so house admins and residents can join immediately.',
      targetName: 'Google Meet — Dry Ground Virtual Admin Room',
      confirmLabel: 'Create Meet Room',
      onConfirm: async () => {
        try {
          const space = await createInstantMeetSpace(googleAccessToken);
          setInstantMeet(space);
          recordWorkspaceExport({
            provider: 'google_meet',
            fileId: space.meetingCode || space.name,
            fileName: `Meet Room ${space.meetingCode}`,
            webViewLink: space.meetingUri,
            exportType: 'Virtual Admin Meet',
            rowCount: 1,
          });
          showToast(`Google Meet room ready: ${space.meetingCode}`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleScheduleCalendarEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) {
      showToast('Enter a meeting title before scheduling.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to add events to Google Calendar.');
      return;
    }

    const startDate = new Date(`${eventDate}T${eventStartTime}:00`);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
    const emails = eventAttendees
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onRequireConfirm({
      title: 'Schedule Event in Google Calendar?',
      description: attachMeet
        ? 'Creates a new event on your primary Google Calendar and automatically attaches a Google Meet video conferencing link.'
        : 'Creates a new event on your primary Google Calendar.',
      targetName: `${eventTitle.trim()} (${eventDate} at ${eventStartTime})`,
      confirmLabel: 'Schedule Event',
      onConfirm: async () => {
        try {
          const created = await createGoogleCalendarEvent(googleAccessToken, {
            summary: eventTitle.trim(),
            description: 'Scheduled via Dry Ground Recovery Housing Portal (Nashville, TN).',
            location: eventHouse,
            startIso: startDate.toISOString(),
            endIso: endDate.toISOString(),
            attendeeEmails: emails,
            includeGoogleMeet: attachMeet,
          });
          setEvents((prev) => [created, ...prev]);
          recordWorkspaceExport({
            provider: 'google_calendar',
            fileId: created.id,
            fileName: created.summary,
            webViewLink: created.hangoutLink || created.htmlLink || '',
            exportType: attachMeet ? 'Calendar + Meet' : 'Calendar Event',
            rowCount: 1,
          });
          showToast('Event added to Google Calendar!');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleSaveMinutesDoc = () => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to save minutes to Google Docs.');
      return;
    }
    const content = buildMeetingMinutesPlainText({
      title: meetingTitle,
      house: meetingHouse,
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      attendees: meetingAttendees,
      meetLink: instantMeet?.meetingUri,
      aiSummary: aiMinutes || 'See captured transcript below.',
      rawTranscript: transcript,
    });
    const docTitle = `Dry Ground Minutes — ${meetingTitle} (${new Date().toISOString().slice(0, 10)})`;

    onRequireConfirm({
      title: 'Save Meeting Minutes to Google Docs?',
      description:
        'Creates a new Google Doc in your Google Drive containing the executive summary, action items, and full meeting transcript.',
      targetName: docTitle,
      confirmLabel: 'Save Google Doc',
      onConfirm: async () => {
        try {
          const doc = await createGoogleDocWithText(googleAccessToken, docTitle, content);
          recordWorkspaceExport({
            provider: 'google_docs',
            fileId: doc.documentId,
            fileName: doc.title,
            webViewLink: doc.webViewLink,
            exportType: 'Business Meeting Minutes',
            rowCount: 1,
          });
          showToast('Meeting minutes saved to Google Docs!');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handlePushActionItemsToTasks = () => {
    const items = extractActionItemsFromMinutes(aiMinutes || transcript);
    if (items.length === 0) {
      showToast('Generate AI Minutes with bulleted action items first.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create Google Tasks.');
      return;
    }

    onRequireConfirm({
      title: `Create ${items.length} Google Task(s) from Meeting Minutes?`,
      description: `Adds ${items.length} action item(s) to your "Dry Ground Recovery" Google Tasks list: ${items
        .slice(0, 3)
        .join(' • ')}${items.length > 3 ? '...' : ''}`,
      targetName: `Google Tasks — Dry Ground Recovery (${items.length} items)`,
      confirmLabel: `Push ${items.length} Task(s)`,
      onConfirm: async () => {
        try {
          const list = await ensureDryGroundTaskList(googleAccessToken);
          for (const item of items) {
            await createGoogleTask(googleAccessToken, list.id, {
              title: item,
              notes: `From ${meetingTitle} (${meetingHouse})`,
            });
          }
          recordWorkspaceExport({
            provider: 'google_tasks',
            fileId: list.id,
            fileName: `Meeting Action Items (${items.length})`,
            webViewLink: 'https://tasks.google.com/',
            exportType: 'Minutes -> Tasks',
            rowCount: items.length,
          });
          showToast(`${items.length} meeting action items synced to Google Tasks!`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* Row 1: Instant Virtual Admin Meet + Calendar Scheduler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Instant Virtual Admin Meet Room */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
                <Video className="w-4 h-4 text-emerald-700" />
                <span>Virtual Admin Meetings (Google Meet)</span>
              </h2>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Start instant virtual check-ins with house admins or pull past Meet transcripts.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateInstantMeet}
              className="px-3 py-2 rounded-xl bg-[#102E24] hover:bg-[#1B4637] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Instant Meet</span>
            </button>
          </div>

          {instantMeet && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-emerald-950">
                  Live Room Ready • {instantMeet.meetingCode}
                </p>
                <p className="text-[11px] text-emerald-800 truncate">{instantMeet.meetingUri}</p>
              </div>
              <a
                href={instantMeet.meetingUri}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
              >
                <span>Join Meet</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Upcoming Google Calendar Events */}
          <div className="pt-2 border-t border-stone-100 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Upcoming Google Calendar Schedule
              </p>
              <button
                type="button"
                disabled={!googleAccessToken || loadingEvents}
                onClick={loadCalendarAndMeet}
                className="text-[11px] font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loadingEvents ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {events.length === 0 ? (
              <div className="space-y-2">
                <p className="text-xs text-stone-500 bg-[#FAF8F4] rounded-xl border border-stone-200 p-3">
                  {googleAccessToken
                    ? 'No upcoming events found. Pick a standing house meeting below or schedule one on the right.'
                    : 'Sign in with Google above to view your live Calendar schedule and join Meet links.'}
                </p>
                <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Standing Nashville House Meetings (Click to Pre-Fill)
                  </p>
                  {[
                    {
                      title: 'Creekside Sunday Business Meeting & Admin Check-In',
                      time: '18:00',
                      label: 'Sun 6:00 PM • Creekside (3913 Creekside Dr)',
                      location: 'Creekside House (3913 Creekside Dr, Nashville, TN)',
                    },
                    {
                      title: 'Whitaker Weekly House Meeting & Curfew Review',
                      time: '19:00',
                      label: 'Mon 7:00 PM • Whitaker (5169 Whitaker Dr)',
                      location: 'Whitaker House (5169 Whitaker Dr, Nashville, TN)',
                    },
                    {
                      title: 'Benzing Mid-Week Recovery & Chore Check-In',
                      time: '19:00',
                      label: 'Wed 7:00 PM • Benzing (83 Benzing Rd)',
                      location: 'Benzing House (83 Benzing Rd, Nashville, TN)',
                    },
                  ].map((preset) => (
                    <button
                      key={preset.title}
                      type="button"
                      onClick={() => {
                        setEventTitle(preset.title);
                        setEventStartTime(preset.time);
                        setEventHouse(preset.location);
                        showToast(`Pre-filled ${preset.title}`);
                      }}
                      className="w-full text-left rounded-lg border border-stone-200/80 bg-white hover:border-emerald-300 px-2.5 py-1.5 transition-colors cursor-pointer"
                    >
                      <p className="text-[11px] font-bold text-[#102E24] truncate">{preset.title}</p>
                      <p className="text-[10px] text-stone-500">{preset.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{ev.summary}</p>
                      <p className="text-[10px] text-stone-500 truncate">
                        {ev.start.dateTime
                          ? new Date(ev.start.dateTime).toLocaleString([], {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })
                          : ev.start.date || 'Scheduled'}
                        {ev.location ? ` • ${ev.location}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {ev.hangoutLink && (
                        <a
                          href={ev.hangoutLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-[10px] font-bold hover:bg-emerald-200"
                        >
                          Join Meet
                        </a>
                      )}
                      {ev.htmlLink && (
                        <a
                          href={ev.htmlLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-600 hover:text-slate-900"
                          aria-label={`Open ${ev.summary} in Calendar`}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Schedule House / Admin / Recovery Meeting on Google Calendar */}
        <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5 mb-1">
                <Calendar className="w-4 h-4 text-blue-700" />
                <span>Schedule House &amp; Admin Calendar Event</span>
              </h2>
              <p className="text-[11px] text-stone-500">
                Sync house business meetings, sponsor 1-on-1s, or NA/AA nights with optional Google Meet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('calendar-view', 'none')}
              className="px-2.5 py-1.5 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-[11px] font-semibold text-[#102E24] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Full Calendar View
            </button>
          </div>

          <form onSubmit={handleScheduleCalendarEvent} className="space-y-2.5">
            <div>
              <label
                htmlFor="cal-event-title"
                className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
              >
                Event Title
              </label>
              <input
                id="cal-event-title"
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="cal-event-date"
                  className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
                >
                  Date
                </label>
                <input
                  id="cal-event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="cal-event-time"
                  className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
                >
                  Start Time (CST)
                </label>
                <input
                  id="cal-event-time"
                  type="time"
                  value={eventStartTime}
                  onChange={(e) => setEventStartTime(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="cal-event-loc"
                  className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
                >
                  House / Location
                </label>
                <input
                  id="cal-event-loc"
                  type="text"
                  value={eventHouse}
                  onChange={(e) => setEventHouse(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="cal-event-attendees"
                  className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
                >
                  Attendees (Optional Emails)
                </label>
                <input
                  id="cal-event-attendees"
                  type="text"
                  value={eventAttendees}
                  onChange={(e) => setEventAttendees(e.target.value)}
                  placeholder="admin@dryground.org, peer@gmail.com"
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={attachMeet}
                onChange={(e) => setAttachMeet(e.target.checked)}
                className="rounded border-stone-300 text-emerald-700"
              />
              <span>Auto-attach Google Meet video conferencing link</span>
            </label>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Add to Google Calendar</span>
            </button>
          </form>
        </section>
      </div>

      {/* Row 2: Live Business Meeting Capture, Transcription & AI Minutes Studio */}
      <section className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-emerald-700" />
              <span>House Business Meeting Capture, Transcription &amp; AI Minutes</span>
            </h2>
            <p className="text-[11px] text-stone-500">
              Capture live house business meetings via microphone or pull transcripts from Google Meet,
              summarize decisions, save official minutes to Google Docs, and push follow-ups to Google Tasks.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLiveTranscription}
              className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                isRecording
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-[#102E24] hover:bg-[#1B4637] text-white'
              }`}
            >
              {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              <span>{isRecording ? 'Stop Live Capture' : 'Start Live Capture'}</span>
            </button>
            <button
              type="button"
              disabled={summarizing}
              onClick={handleSummarizeMinutes}
              className="px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{summarizing ? 'Summarizing...' : 'Generate AI Minutes'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            type="text"
            aria-label="Meeting title"
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Meeting title"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <select
            aria-label="Select house"
            value={meetingHouse}
            onChange={(e) => setMeetingHouse(e.target.value)}
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          >
            <option value="Creekside">Creekside House</option>
            <option value="Whitaker">Whitaker House</option>
            <option value="Benzing">Benzing House</option>
            <option value="All 3 Houses">All 3 Nashville Houses</option>
          </select>
          <input
            type="text"
            aria-label="Meeting attendees"
            value={meetingAttendees}
            onChange={(e) => setMeetingAttendees(e.target.value)}
            placeholder="Attendees"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
        </div>

        {conferences.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap bg-[#FAF8F4] border border-stone-200 rounded-xl px-3 py-2">
            <span className="text-[11px] font-bold text-stone-600">
              Recent Google Meet Records ({loadingConfs ? '...' : conferences.length}):
            </span>
            {conferences.slice(0, 4).map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => handlePullMeetTranscript(c.name)}
                className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 hover:border-emerald-600 text-[11px] font-semibold text-slate-700 cursor-pointer"
              >
                Import Transcript ({c.startTime ? new Date(c.startTime).toLocaleDateString() : c.name.slice(-6)})
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="meeting-transcript-input"
              className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
            >
              Live / Imported Transcript
            </label>
            <textarea
              id="meeting-transcript-input"
              rows={6}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>
          <div>
            <label
              htmlFor="meeting-minutes-output"
              className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
            >
              Structured Minutes &amp; Action Items
            </label>
            <textarea
              id="meeting-minutes-output"
              rows={6}
              value={aiMinutes}
              onChange={(e) => setAiMinutes(e.target.value)}
              placeholder="Click 'Generate AI Minutes' to distill decisions and bulleted action items from the transcript..."
              className="w-full rounded-xl border border-stone-200 bg-emerald-50/40 p-3 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleSaveMinutesDoc}
            className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Save Minutes to Google Docs</span>
          </button>
          <button
            type="button"
            onClick={handlePushActionItemsToTasks}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Push Action Items to Google Tasks</span>
          </button>
        </div>
      </section>
    </div>
  );
};
