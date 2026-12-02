import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { NashvilleMeetingsMap } from '../components/NashvilleMeetingsMap';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import {
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from '../components/WorkspaceConfirmModal';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { MEETINGS_DATA } from '../data/mockData';
import { createGoogleCalendarEvent } from '../lib/workspaceSuiteApi';
import {
  computeWeeklyMeetingCompliance,
  filterMeetingsList,
  isSafeExternalUrl,
} from '../utils/recoveryLogic';
import type { MeetingRecord } from '../utils/recoveryLogic';

type FellowshipFilter = 'All' | 'AA' | 'NA' | 'CA' | 'Al-Anon';

interface GroundedSearchResult {
  answer: string;
  webSources: Array<{ title: string; uri: string }>;
  mapsSources: Array<{ title: string; uri: string }>;
}

const RADII = [
  { label: '10mi', miles: 10 },
  { label: '15mi', miles: 15 },
  { label: '25mi', miles: 25 },
];

export const MeetingsFinder: React.FC = () => {
  const {
    navigate,
    openWorkspaceTab,
    showToast,
    attendanceLogs,
    logAttendance,
    submitRequest,
    recordWorkspaceExport,
  } = useApp();
  const { apiFetch, googleAccessToken } = useAuth();
  const [confirmCalendarReq, setConfirmCalendarReq] = useState<WorkspaceConfirmRequest | null>(null);
  const [calendarBusy, setCalendarBusy] = useState(false);

  const [searchQuery, setSearchQuery] = useState('Creekside Dr, Nashville, TN 37211');
  const [radiusIndex, setRadiusIndex] = useState(0);
  const [fellowship, setFellowship] = useState<FellowshipFilter>('All');
  const [selectedMeeting, setSelectedMeeting] = useState<MeetingRecord | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showTransitModal, setShowTransitModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceMeetingName, setAttendanceMeetingName] = useState('NA — Recovery Together');
  const [attendanceFellowship, setAttendanceFellowship] = useState('NA');
  const [attendanceAddress, setAttendanceAddress] = useState('890 Thompson Ln, Nashville, TN 37211');
  const [chairInitials, setChairInitials] = useState('M.T.');

  // Live NA / AA / CA Search + Maps Grounding state
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveResult, setLiveResult] = useState<GroundedSearchResult | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveQueryLabel, setLiveQueryLabel] = useState('');

  const visibleMeetings = filterMeetingsList(
    MEETINGS_DATA,
    fellowship,
    searchQuery,
    RADII[radiusIndex].miles
  );

  const compliance = computeWeeklyMeetingCompliance(attendanceLogs, 1);

  const runLiveMeetingSearch = async (overrideQuery?: string, overrideFellowship?: FellowshipFilter) => {
    const targetFellowship = overrideFellowship ?? fellowship;
    const rawQuery = (overrideQuery ?? searchQuery).trim() || '37211 Nashville TN';
    const fullQuery =
      targetFellowship === 'All'
        ? `NA, AA, and CA recovery meetings tonight near ${rawQuery}`
        : `${targetFellowship} recovery meetings near ${rawQuery}`;

    setLiveLoading(true);
    setLiveError(null);
    setLiveQueryLabel(fullQuery);
    try {
      const res = await apiFetch<GroundedSearchResult>('/api/ai/meetings-search', {
        method: 'POST',
        body: JSON.stringify({
          query: fullQuery,
          fellowship: targetFellowship,
          latitude: 36.0772,
          longitude: -86.6974,
          includeMaps: true,
        }),
      });
      setLiveResult(res);
      showToast('Live Nashville schedules verified via Search & Maps');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to reach live meeting search right now.';
      setLiveError(msg);
      showToast(msg);
    } finally {
      setLiveLoading(false);
    }
  };

  const badgeColors = {
    AA: 'bg-blue-600/25 border-blue-500/40 text-blue-400',
    NA: 'bg-emerald-600/25 border-emerald-500/40 text-emerald-400',
    CA: 'bg-amber-600/25 border-amber-500/40 text-amber-400',
    'Al-Anon': 'bg-purple-600/25 border-purple-500/40 text-purple-400',
  };

  const buttonColors = {
    AA: 'bg-blue-600 hover:bg-blue-500',
    NA: 'bg-emerald-600 hover:bg-emerald-500',
    CA: 'bg-amber-600 hover:bg-amber-500',
    'Al-Anon': 'bg-purple-600 hover:bg-purple-500',
  };

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="dark" />

      {/* Top Navigation */}
      <section
        className="px-4 py-2 flex items-center justify-between z-20 shrink-0"
        data-purpose="top-navigation-bar"
      >
        <button
          type="button"
          aria-label="Go Back"
          onClick={() => navigate('approach-1-home', 'push_back')}
          className="w-9 h-9 rounded-full bg-slate-800/80 active:bg-slate-700 flex items-center justify-center text-slate-200 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center">
            <DryGroundLogo className="w-7 h-7 rounded-md mr-2" />
            <h1 className="text-base font-bold text-white tracking-tight">Meetings &amp; Live Map</h1>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Nashville NA • AA • CA Network</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('ai-coach', 'push')}
          className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-[10px] font-bold text-cyan-200"
        >
          AI Coach
        </button>
      </section>

      {/* Scrollable Content */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar pb-24 px-4 space-y-4"
        data-purpose="main-meetings-feed"
      >
        {/* Search and Live NA/AA/CA Grounding Bar */}
        <section className="space-y-2 mt-1" data-purpose="search-location-bar">
          <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-2xl px-3 py-2 shadow-inner">
            <Search className="w-4 h-4 text-emerald-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  runLiveMeetingSearch();
                }
              }}
              placeholder="Search ZIP (37211), Antioch, NA, or meeting..."
              className="bg-transparent border-0 p-0 text-xs font-medium text-slate-100 placeholder-slate-400 focus:ring-0 focus:outline-none w-full"
            />
            <button
              type="button"
              onClick={() => setRadiusIndex((i) => (i + 1) % RADII.length)}
              className="ml-1.5 px-2 py-1 text-[10px] font-semibold bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-lg shrink-0"
            >
              {RADII[radiusIndex].label}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={liveLoading}
              onClick={() => runLiveMeetingSearch(undefined, fellowship === 'All' ? 'NA' : fellowship)}
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow disabled:opacity-50 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {liveLoading
                  ? 'Searching nanashville.org & Maps...'
                  : `Live Search ${fellowship === 'All' ? 'NA & AA' : fellowship} Near Me`}
              </span>
            </button>
            <button
              type="button"
              disabled={liveLoading}
              onClick={() => {
                setFellowship('NA');
                runLiveMeetingSearch('NA meetings tonight near 37211 Creekside Dr Nashville TN', 'NA');
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-800 border border-emerald-500/40 text-emerald-300 text-xs font-bold shrink-0 hover:bg-slate-700 transition"
            >
              NA Tonight
            </button>
          </div>
        </section>

        {/* Inline Fallback Card when Live Search is unavailable */}
        {liveError && !liveResult && (
          <section className="rounded-2xl bg-slate-900 border border-amber-500/40 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <p className="font-bold text-amber-300">Live AI Search Notice</p>
              <button
                type="button"
                onClick={() => setLiveError(null)}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Dismiss
              </button>
            </div>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Showing verified local Nashville meetings below. You can also check tonight&apos;s
              official schedules directly:
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href="https://nanashville.org/meetings/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/25 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold"
              >
                <span>NA Nashville</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://aanashville.org/meetings/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600/25 border border-blue-500/40 text-blue-200 text-[11px] font-bold"
              >
                <span>AA Nashville</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://ca.org/meetings/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600/25 border border-amber-500/40 text-amber-200 text-[11px] font-bold"
              >
                <span>CA Meetings</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </section>
        )}

        {/* Live Grounded NA/AA/CA Result Panel */}
        {liveResult && (
          <section className="rounded-2xl bg-slate-900 border border-emerald-500/40 p-4 space-y-2.5 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                <h2 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                  Live Grounded Results
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLiveResult(null)}
                className="text-[11px] text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
            {liveQueryLabel && (
              <p className="text-[10px] text-slate-400">Query: {liveQueryLabel}</p>
            )}
            <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
              {liveResult.answer}
            </div>

            {/* Grounded Google Maps URIs (Required by Gemini Maps Grounding policy) */}
            {liveResult.mapsSources.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Google Maps Locations
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {liveResult.mapsSources
                    .filter((src) => isSafeExternalUrl(src.uri))
                    .map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-600/30"
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[180px]">{src.title}</span>
                      </a>
                    ))}
                </div>
              </div>
            )}

            {/* Grounded Official Web Links (nanashville.org, aanashville.org, ca.org) */}
            {liveResult.webSources.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  Official Web Sources
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {liveResult.webSources
                    .filter((src) => isSafeExternalUrl(src.uri))
                    .map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[11px] font-semibold text-blue-200 hover:bg-slate-700"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[180px]">{src.title}</span>
                      </a>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Category Filters */}
        <nav
          aria-label="Fellowship selection"
          className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5"
          data-purpose="fellowship-category-filters"
        >
          <button
            type="button"
            onClick={() => setFellowship('All')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
              fellowship === 'All'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            All ({MEETINGS_DATA.length})
          </button>
          {(
            [
              { id: 'NA', dot: 'bg-emerald-400', cls: 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40' },
              { id: 'AA', dot: 'bg-blue-400', cls: 'bg-blue-600/30 text-blue-300 border-blue-500/40' },
              { id: 'CA', dot: 'bg-amber-400', cls: 'bg-amber-600/30 text-amber-300 border-amber-500/40' },
              { id: 'Al-Anon', dot: 'bg-purple-400', cls: 'bg-purple-600/30 text-purple-300 border-purple-500/40' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFellowship(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border shrink-0 flex items-center space-x-1.5 transition ${
                fellowship === f.id ? 'ring-2 ring-white/70 ' + f.cls : f.cls
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${f.dot}`} />
              <span>{f.id}</span>
            </button>
          ))}
        </nav>

        {/* Interactive Google Maps Platform Preview */}
        <section
          className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-lg"
          data-purpose="map-view-card"
        >
          <NashvilleMeetingsMap
            meetings={visibleMeetings}
            selectedMeetingId={selectedMeeting?.id ?? null}
            onSelectMeeting={(m) => setSelectedMeeting(m)}
            heightClass="h-56"
          />

          <div className="px-3 py-2 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-[11px] text-slate-300">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
              <span>
                {visibleMeetings.length} verified pins • 3 Dry Ground Homes
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 transition-colors"
            >
              Expand Map
            </button>
          </div>
        </section>

        {/* Handbook Weekly Meeting Compliance Card (Self-Reported vs Verified) */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Weekly Attendance Requirement
              </p>
              <p className="text-xs text-slate-200 font-semibold mt-0.5">
                {compliance.verifiedCount} Chair-Verified / {compliance.requiredWeekly} Required
                <span className="text-slate-400 font-normal">
                  {' '}
                  ({compliance.selfReportedCount} total logged)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAttendanceModal(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0"
            >
              + Log Slip
            </button>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((compliance.verifiedCount / compliance.requiredWeekly) * 100)
                )}%`,
              }}
            />
          </div>
          <p className="text-[11px] text-slate-400">
            {compliance.meetsTarget
              ? 'Weekly 5-meeting target verified for Sunday House Meeting.'
              : `${compliance.remainingToVerify} more chair-signed slip(s) needed this week (Dry Ground Handbook p. 31).`}
          </p>
        </section>

        {/* Transportation Banner */}
        <section
          className="bg-gradient-to-r from-emerald-950/70 via-slate-900/80 to-teal-950/70 border border-emerald-700/40 rounded-2xl p-3.5 flex items-start space-x-3 shadow-md"
          data-purpose="resident-transit-assistance"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path
                d="M8 7h8m-8 4h8m-6 4h4m-8 4h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                WeGo Journey Pass &amp; WeGo Link
              </h4>
              <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-400/30">
                Route 52 / 55
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-snug">
              Discounted Uber rides to bus stops via{' '}
              <a
                href="https://www.wegotransit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 underline font-semibold"
              >
                WeGo Link
              </a>
              . Need a ride to tonight&apos;s meeting?
            </p>
            <div className="mt-2 flex items-center flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowTransitModal(true)}
                className="text-[11px] font-semibold text-emerald-300 hover:text-white underline underline-offset-2"
              >
                Request Ride Assist
              </button>
              <button
                type="button"
                onClick={() => openWorkspaceTab('chat-rides')}
                className="text-[11px] font-semibold text-cyan-300 hover:text-white"
              >
                House Ride Chat →
              </button>
              <button
                type="button"
                onClick={() => navigate('resources-guide', 'push')}
                className="text-[11px] font-semibold text-slate-300 hover:text-white"
              >
                Bus Pass Guide →
              </button>
            </div>
          </div>
        </section>

        {/* Meeting Listings */}
        <section className="space-y-3" data-purpose="meeting-feed-cards">
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-sm font-bold text-white tracking-wide">Verified Nashville Meetings</h2>
            <span className="text-xs text-slate-400">Official directories</span>
          </div>

          {visibleMeetings.map((m) => (
            <article
              key={m.id}
              onClick={() => setSelectedMeeting(m)}
              className="bg-slate-800/80 hover:bg-slate-800 transition border border-slate-700/80 rounded-2xl p-4 shadow-md relative cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div
                    className={`w-10 h-10 rounded-xl border font-extrabold flex items-center justify-center text-sm shrink-0 ${badgeColors[m.fellowship]}`}
                  >
                    {m.fellowship === 'Al-Anon' ? 'AL' : m.fellowship}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <h3 className="text-sm font-bold text-white leading-tight">{m.name}</h3>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {m.status}
                      </span>
                    </div>
                    <p className="text-xs text-blue-300 font-medium mt-0.5 flex items-center space-x-1 flex-wrap">
                      <span>{m.distance}</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">{m.time}</span>
                      <span>•</span>
                      <span>{m.format}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-start space-x-1.5 text-xs text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span className="truncate">{m.address}</span>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                  {m.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/70 text-slate-300 font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMeeting(m);
                  }}
                  className={`${buttonColors[m.fellowship]} text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow transition-colors`}
                >
                  {m.cta}
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Recent Logged Attendance Slips */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              This Week&apos;s Meeting Sheet
            </h3>
            <button
              type="button"
              onClick={() => setShowAttendanceModal(true)}
              className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300"
            >
              Add Chair Signature
            </button>
          </div>
          <div className="space-y-2">
            {attendanceLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-2 bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100 truncate">{log.meetingName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{log.attendedAt}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    log.verified
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {log.verified && <CheckCircle2 className="w-3 h-3" />}
                  {log.verified ? `Chair: ${log.chairInitials}` : 'Self-Logged'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Navigation */}
      <nav
        className="absolute bottom-0 left-0 right-0 bg-slate-950/95 border-t border-slate-800/90 px-4 pt-2.5 pb-6 flex justify-around items-center backdrop-blur-md z-30"
        data-purpose="app-tab-bar"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-1-home', 'none');
          }}
          className="flex flex-col items-center text-slate-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] mt-1 font-medium">Home</span>
        </a>

        <a
          href="#meetings"
          onClick={(e) => e.preventDefault()}
          className="flex flex-col items-center text-emerald-400 font-semibold"
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[10px] mt-1">Meetings</span>
        </a>

        <a
          href="#checkin"
          onClick={(e) => {
            e.preventDefault();
            navigate('daily-checkin', 'slide_up');
          }}
          className="flex flex-col items-center -mt-4"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-900/50 border-2 border-slate-950 active:scale-95 transition-transform">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-[10px] mt-0.5 text-slate-400 font-medium">Check-in</span>
        </a>

        <a
          href="#resources"
          onClick={(e) => {
            e.preventDefault();
            navigate('resources-guide', 'none');
          }}
          className="flex flex-col items-center text-slate-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] mt-1 font-medium">Guide</span>
        </a>

        <a
          href="#coach"
          onClick={(e) => {
            e.preventDefault();
            navigate('ai-coach', 'none');
          }}
          className="flex flex-col items-center text-slate-400 hover:text-white transition-colors"
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-medium">AI Coach</span>
        </a>
      </nav>

      {/* Selected Meeting Details Modal */}
      {selectedMeeting && (
        <div
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-3"
          onClick={() => setSelectedMeeting(null)}
        >
          <div
            className="w-full bg-slate-900 border border-slate-700 rounded-3xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{selectedMeeting.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedMeeting(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-emerald-400 font-semibold">
              {selectedMeeting.time} • {selectedMeeting.format} ({selectedMeeting.distance})
            </p>
            <p className="text-xs text-slate-300">{selectedMeeting.address}</p>
            <div className="flex flex-wrap gap-2">
              {isSafeExternalUrl(selectedMeeting.sourceUrl) && (
                <a
                  href={selectedMeeting.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 underline"
                >
                  <span>Verify on Official Directory</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <div className="flex gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                  selectedMeeting.address
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold text-center"
              >
                Directions
              </a>
              <button
                type="button"
                onClick={() => {
                  const target = selectedMeeting;
                  if (!googleAccessToken) {
                    setSelectedMeeting(null);
                    showToast('Sign in with Google to add meetings directly to Google Calendar');
                    openWorkspaceTab('meet-calendar');
                    return;
                  }
                  const start = new Date();
                  start.setHours(19, 0, 0, 0);
                  if (start.getTime() < Date.now()) start.setDate(start.getDate() + 1);
                  const end = new Date(start.getTime() + 60 * 60 * 1000);
                  setConfirmCalendarReq({
                    title: 'Add Meeting to Google Calendar?',
                    description: `Adds "${target.name}" (${target.time}) at ${target.address} to your primary Google Calendar.`,
                    targetName: target.name,
                    confirmLabel: 'Add to Calendar',
                    onConfirm: async () => {
                      const created = await createGoogleCalendarEvent(googleAccessToken, {
                        summary: `${target.fellowship} Meeting: ${target.name}`,
                        description: `${target.format} • ${target.time} • Dry Ground Recovery Nashville`,
                        location: target.address,
                        startIso: start.toISOString(),
                        endIso: end.toISOString(),
                      });
                      recordWorkspaceExport({
                        provider: 'google_calendar',
                        fileId: created.id,
                        fileName: created.summary,
                        webViewLink: created.htmlLink || '',
                        exportType: 'Recovery Meeting Calendar',
                        rowCount: 1,
                      });
                      showToast(`Added "${target.name}" to Google Calendar!`);
                    },
                  });
                }}
                className="px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAttendanceMeetingName(selectedMeeting.name);
                  setAttendanceFellowship(selectedMeeting.fellowship);
                  setAttendanceAddress(selectedMeeting.address);
                  setSelectedMeeting(null);
                  setShowAttendanceModal(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold"
              >
                Log Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Google Maps Modal */}
      {showMapModal && (
        <div
          className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="w-full bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Nashville Fellowship Map</h3>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-800">
              <NashvilleMeetingsMap
                meetings={visibleMeetings}
                selectedMeetingId={selectedMeeting?.id ?? null}
                onSelectMeeting={(m) => {
                  setShowMapModal(false);
                  setSelectedMeeting(m);
                }}
                heightClass="h-80"
              />
            </div>
          </div>
        </div>
      )}

      {/* Transit Assist Modal */}
      {showTransitModal && (
        <div
          className="absolute inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center p-3"
          onClick={() => setShowTransitModal(false)}
        >
          <div
            className="w-full bg-slate-900 border border-slate-700 rounded-3xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Resident Ride Assist</h3>
            <p className="text-xs text-slate-300">
              Need a ride voucher or house carpool to tonight&apos;s NA or AA meeting? Submitting
              logs a Ride Assist ticket directly to Creekside leadership.
            </p>
            <button
              type="button"
              onClick={() => {
                submitRequest({
                  house: 'Creekside',
                  category: 'ride',
                  subject: 'Evening Meeting Ride Assist',
                  details: 'Requesting transit assistance or carpool from Creekside House to tonight’s 7:30 PM NA meeting.',
                  confidential: false,
                });
                setShowTransitModal(false);
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Confirm Ride Assist Request
            </button>
          </div>
        </div>
      )}

      {/* Attendance Slip Modal */}
      {showAttendanceModal && (
        <div
          className="absolute inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end justify-center p-3"
          onClick={() => setShowAttendanceModal(false)}
        >
          <div
            className="w-full bg-slate-900 border border-slate-700 rounded-3xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Digital Meeting Attendance Slip</h3>
            <p className="text-xs text-slate-400">
              Ask the meeting chairperson to enter their initials so this counts as chair-verified
              toward your 5/week requirement.
            </p>
            <input
              type="text"
              value={attendanceMeetingName}
              onChange={(e) => setAttendanceMeetingName(e.target.value)}
              placeholder="Meeting Name"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={chairInitials}
              onChange={(e) => setChairInitials(e.target.value)}
              placeholder="Chairperson Initials (leave blank for self-logged)"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => {
                logAttendance({
                  fellowship: attendanceFellowship,
                  meetingName: attendanceMeetingName || 'Nashville NA Meeting',
                  address: attendanceAddress,
                  chairInitials,
                });
                setShowAttendanceModal(false);
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Save Attendance Verification
            </button>
          </div>
        </div>
      )}
      <WorkspaceConfirmModal
        request={confirmCalendarReq}
        busy={calendarBusy}
        onCancel={() => setConfirmCalendarReq(null)}
        onConfirm={async () => {
          if (!confirmCalendarReq) return;
          setCalendarBusy(true);
          try {
            await confirmCalendarReq.onConfirm();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to add calendar event.');
          } finally {
            setCalendarBusy(false);
            setConfirmCalendarReq(null);
          }
        }}
      />
    </div>
  );
};
