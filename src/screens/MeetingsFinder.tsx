import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { MEETINGS_DATA } from '../data/mockData';
import { useApp } from '../context/AppContext';

type FellowshipFilter = 'All' | 'AA' | 'NA' | 'CA' | 'Al-Anon';

export const MeetingsFinder: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('Creekside Dr, Nashville, TN 37211');
  const [radiusIndex, setRadiusIndex] = useState(0);
  const [fellowship, setFellowship] = useState<FellowshipFilter>('All');
  const [selectedMeeting, setSelectedMeeting] = useState<(typeof MEETINGS_DATA)[number] | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showTransitModal, setShowTransitModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [chairInitials, setChairInitials] = useState('M.T.');

  const radii = ['5mi', '10mi', '15mi'];

  const visibleMeetings = MEETINGS_DATA.filter((m) => {
    const matchesFellowship = fellowship === 'All' || m.fellowship === fellowship;
    const q = searchQuery.toLowerCase();
    const isDefaultAddr = q.includes('creekside dr');
    const matchesQuery =
      isDefaultAddr ||
      !q.trim() ||
      m.name.toLowerCase().includes(q) ||
      m.address.toLowerCase().includes(q) ||
      m.format.toLowerCase().includes(q);
    return matchesFellowship && matchesQuery;
  });

  const badgeColors = {
    AA: 'bg-blue-600/25 border-blue-500/40 text-blue-400',
    NA: 'bg-emerald-600/25 border-emerald-500/40 text-emerald-400',
    CA: 'bg-amber-600/25 border-amber-500/40 text-amber-400',
    'Al-Anon': 'bg-purple-600/25 border-purple-500/40 text-purple-400',
  };

  const buttonColors = {
    AA: 'bg-blue-600 hover:bg-blue-500',
    NA: 'bg-emerald-600 hover:bg-emerald-500',
    CA: 'bg-slate-700 hover:bg-slate-600',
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
            <h1 className="text-base font-bold text-white tracking-tight">Meetings Near You</h1>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Dry Ground Recovery Network</p>
        </div>

        <button
          type="button"
          aria-label="Filter Options"
          onClick={() => {
            setFellowship('All');
            showToast('Showing verified Nashville meetings within ' + radii[radiusIndex]);
          }}
          className="w-9 h-9 rounded-full bg-slate-800/80 active:bg-slate-700 flex items-center justify-center text-slate-200 transition-colors relative"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
        </button>
      </section>

      {/* Scrollable Content */}
      <div
        className="flex-1 overflow-y-auto no-scrollbar pb-24 px-4 space-y-4"
        data-purpose="main-meetings-feed"
      >
        {/* Search and Location */}
        <section className="relative mt-1" data-purpose="search-location-bar">
          <div className="flex items-center bg-slate-800/90 border border-slate-700/80 rounded-2xl px-3.5 py-2.5 shadow-inner backdrop-blur-sm">
            <svg className="w-4 h-4 text-emerald-400 mr-2.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path
                clipRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                fillRule="evenodd"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ZIP, city, or meeting name..."
              className="bg-transparent border-0 p-0 text-sm font-medium text-slate-100 placeholder-slate-400 focus:ring-0 focus:outline-none w-full"
            />
            <button
              type="button"
              onClick={() => setRadiusIndex((i) => (i + 1) % radii.length)}
              className="ml-2 px-2 py-1 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg flex items-center space-x-1 shrink-0 transition-colors"
            >
              <span>Radius: {radii[radiusIndex]}</span>
            </button>
          </div>
        </section>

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
            All (18)
          </button>
          {(
            [
              { id: 'AA', dot: 'bg-blue-400', cls: 'bg-blue-600/30 text-blue-300 border-blue-500/40' },
              { id: 'NA', dot: 'bg-emerald-400', cls: 'bg-emerald-600/30 text-emerald-300 border-emerald-500/40' },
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

        {/* Interactive Map Preview */}
        <section
          className="relative rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-lg"
          data-purpose="map-view-card"
        >
          <div className="h-44 w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative">
            <svg className="absolute inset-0 w-full h-full opacity-20 stroke-slate-500" viewBox="0 0 400 180">
              <line strokeWidth="1.5" x1="0" x2="400" y1="40" y2="40" />
              <line strokeDasharray="6,4" strokeWidth="3" x1="0" x2="400" y1="110" y2="120" />
              <line strokeWidth="1" x1="0" x2="400" y1="150" y2="150" />
              <line strokeWidth="1.5" x1="70" x2="70" y1="0" y2="200" />
              <line strokeWidth="3" x1="180" x2="160" y1="0" y2="200" />
              <line strokeWidth="1.5" x1="280" x2="310" y1="0" y2="200" />
              <path d="M 0,30 Q 120,70 200,30 T 400,60" fill="none" opacity="0.4" stroke="#0284c7" strokeWidth="6" />
            </svg>

            {/* Current User Pin */}
            <div className="absolute top-[52%] left-[42%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="relative flex items-center justify-center">
                <span className="absolute w-8 h-8 rounded-full bg-emerald-500/40 animate-ping" />
                <div className="w-4 h-4 bg-emerald-400 rounded-full border-2 border-white shadow-md z-10" />
              </div>
              <span className="text-[9px] font-bold bg-slate-900/90 text-emerald-300 px-1.5 py-0.5 rounded shadow mt-1 border border-emerald-500/30">
                You (Davidson House)
              </span>
            </div>

            {visibleMeetings.slice(0, 3).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMeeting(m)}
                style={{ top: m.pinTop, left: m.pinLeft }}
                className="absolute flex items-center group cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full text-white font-bold text-[9px] flex items-center justify-center shadow-lg border border-white ${
                    m.fellowship === 'AA'
                      ? 'bg-blue-600'
                      : m.fellowship === 'NA'
                        ? 'bg-emerald-600'
                        : m.fellowship === 'CA'
                          ? 'bg-amber-600'
                          : 'bg-purple-600'
                  }`}
                >
                  {m.fellowship === 'Al-Anon' ? 'AL' : m.fellowship}
                </div>
                <span className="text-[9px] bg-slate-950/85 text-slate-200 px-1 rounded ml-1 font-medium">
                  {m.distance}
                </span>
              </button>
            ))}
          </div>

          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <div className="bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700/60 flex items-center space-x-1.5 text-[11px] text-slate-300">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
              <span>Showing {visibleMeetings.length} verified meetings</span>
            </div>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              className="pointer-events-auto bg-slate-900/90 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700/80 shadow transition-colors flex items-center space-x-1"
            >
              <span>Expand Map</span>
              <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                />
              </svg>
            </button>
          </div>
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
                Free Resident Transit
              </h4>
              <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-400/30">
                Active Pass
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-snug">
              Bus Route 52 stop is a <span className="font-semibold text-white">3-min walk</span>.
              Need a ride to a mandatory meeting?
            </p>
            <div className="mt-2 flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setShowTransitModal(true)}
                className="text-[11px] font-semibold text-emerald-300 hover:text-white underline underline-offset-2 flex items-center space-x-1"
              >
                <span>Request Uber / Ride Assist</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* Meeting Listings */}
        <section className="space-y-3" data-purpose="meeting-feed-cards">
          <div className="flex items-center justify-between pt-1">
            <h2 className="text-sm font-bold text-white tracking-wide">Upcoming Meetings</h2>
            <span className="text-xs text-slate-400">Sorted by time</span>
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
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-bold text-white leading-tight">{m.name}</h3>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {m.status}
                      </span>
                    </div>
                    <p className="text-xs text-blue-300 font-medium mt-0.5 flex items-center space-x-1">
                      <span>{m.distance}</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">{m.time}</span>
                      <span>•</span>
                      <span>{m.format}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Meeting actions"
                  className="text-slate-400 hover:text-white p-1"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                </button>
              </div>

              <div className="mt-3 flex items-start space-x-1.5 text-xs text-slate-300">
                <svg className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
                <span className="truncate">{m.address}</span>
              </div>

              <div className="mt-3.5 pt-3 border-t border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-1.5">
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
                  className={`${buttonColors[m.fellowship]} text-white text-xs font-semibold px-3 py-1.5 rounded-xl flex items-center space-x-1 shadow transition-colors`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                  <span>{m.cta}</span>
                </button>
              </div>
            </article>
          ))}
        </section>

        {/* Attendance Verification Card */}
        <section
          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center"
          data-purpose="attendance-proof-card"
        >
          <p className="text-xs font-semibold text-slate-300">
            Need attendance verification signed?
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            House managers can accept chair digital signatures directly in this app.
          </p>
          <button
            type="button"
            onClick={() => setShowAttendanceModal(true)}
            className="mt-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center space-x-1"
          >
            <span>Open Digital Meeting Attendance Slip</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </button>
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
          <div className="relative">
            <svg className="w-5 h-5 fill-emerald-500/20 stroke-emerald-400" strokeWidth="2" viewBox="0 0 24 24">
              <path
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
          </div>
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
            navigate('media-library', 'none');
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
          <span className="text-[10px] mt-1 font-medium">Resources</span>
        </a>

        <a
          href="#more"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-2-focused', 'none');
          }}
          className="flex flex-col items-center text-slate-400 hover:text-white transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] mt-1 font-medium">More</span>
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
            <div className="bg-slate-800/80 rounded-xl p-3 text-xs text-slate-300">
              Transit: Route 52 departs Creekside every 20 mins. Estimated ride: 11 minutes.
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  showToast(`Turn-by-turn route loaded to ${selectedMeeting.name}`);
                  setSelectedMeeting(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Start Route
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMeeting(null);
                  setShowAttendanceModal(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold"
              >
                Log Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Expanded Map Modal */}
      {showMapModal && (
        <div
          className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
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
            <div className="h-72 rounded-2xl bg-slate-950 border border-slate-800 relative overflow-hidden">
              <svg className="absolute inset-0 w-full h-full opacity-25 stroke-slate-500" viewBox="0 0 400 280">
                <line strokeWidth="1.5" x1="0" x2="400" y1="60" y2="60" />
                <line strokeDasharray="6,4" strokeWidth="3" x1="0" x2="400" y1="160" y2="170" />
                <line strokeWidth="2" x1="120" x2="140" y1="0" y2="280" />
                <line strokeWidth="1.5" x1="260" x2="290" y1="0" y2="280" />
                <path d="M 0,45 Q 150,95 220,45 T 400,80" fill="none" opacity="0.5" stroke="#0284c7" strokeWidth="8" />
              </svg>
              <div className="absolute top-1/2 left-[42%] -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="w-4 h-4 bg-emerald-400 rounded-full border-2 border-white mx-auto" />
                <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-emerald-300">
                  Creekside House
                </span>
              </div>
              {MEETINGS_DATA.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setShowMapModal(false);
                    setSelectedMeeting(m);
                  }}
                  style={{ top: m.pinTop, left: m.pinLeft }}
                  className="absolute px-2 py-1 rounded-full bg-slate-800 border border-white/30 text-[10px] font-bold text-white"
                >
                  {m.fellowship} ({m.distance})
                </button>
              ))}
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
              Your Dry Ground Nashville transit voucher covers verified rides to tonight&apos;s
              Midtown AA or NA Recovery Together meetings.
            </p>
            <button
              type="button"
              onClick={() => {
                setShowTransitModal(false);
                showToast('Ride voucher queued with Creekside House Manager');
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Confirm Ride Voucher Request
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
              Ask the meeting chair to verify initials &amp; submit to Creekside records.
            </p>
            <input
              type="text"
              value={chairInitials}
              onChange={(e) => setChairInitials(e.target.value)}
              placeholder="Chairperson Initials"
              className="w-full rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="button"
              onClick={() => {
                setShowAttendanceModal(false);
                showToast(`Attendance verified (${chairInitials || 'Chair'}) & synced to portal`);
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              Submit Attendance Verification
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
