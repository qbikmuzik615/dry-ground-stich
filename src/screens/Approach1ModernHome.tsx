import React, { useState } from 'react';
import { IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

export const Approach1ModernHome: React.FC = () => {
  const { navigate, notifications, gameScores } = useApp();
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [thoughtExpanded, setThoughtExpanded] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;
  const bestRunScore = gameScores.reduce((max, s) => Math.max(max, s.score), 0);

  return (
    <div className="w-full h-full bg-midnight text-slate-100 flex flex-col relative overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_10%_15%,rgba(56,189,248,0.08)_0%,transparent_45%),radial-gradient(circle_at_90%_40%,rgba(168,85,247,0.09)_0%,transparent_50%),radial-gradient(circle_at_50%_90%,rgba(16,185,129,0.06)_0%,transparent_50%)]" />

      <IOSStatusBar variant="dark" />

      {/* App Navigation Header */}
      <section className="px-6 pt-2 pb-2 flex items-center justify-between z-20 shrink-0" data-purpose="app-header">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/30 border border-cyan-500/30 flex items-center justify-center p-1.5 shadow-sm">
            <svg className="w-full h-full text-cyan-400" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 32 32">
              <path d="M3 26L13 7l7 14 3-5 6 10H3z" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center">Dry Ground</h1>
            <p className="text-[11px] font-medium tracking-wide text-cyan-400/90 uppercase">Recovery</p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => navigate('notifications', 'push')}
            className="relative w-9 h-9 rounded-full bg-midnight-light/70 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white active:scale-95 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full ring-2 ring-midnight" />
            )}
          </button>
          <button
            type="button"
            aria-label="Resident Profile"
            onClick={() => setShowProfileModal(true)}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 border border-white/15 flex items-center justify-center text-slate-300 hover:text-white active:scale-95 transition overflow-hidden"
          >
            <svg className="w-5 h-5 text-slate-300 translate-y-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path clipRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" fillRule="evenodd" />
            </svg>
          </button>
        </div>
      </section>

      {/* Scrollable Content Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-24 pt-2 space-y-4 relative z-10" data-purpose="scroll-container">
        {/* Resident Greeting */}
        <section className="space-y-0.5 pt-1" data-purpose="user-greeting">
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-1.5">
            Welcome back, Jordan <span className="text-xl">👋</span>
          </h2>
          <p className="text-sm text-slate-400 font-normal">One day at a time.</p>
        </section>

        {/* Hero Clean Time Counter */}
        <section
          role="button"
          tabIndex={0}
          onClick={() => navigate('goals-habits', 'push')}
          onKeyDown={(e) => e.key === 'Enter' && navigate('goals-habits', 'push')}
          className="glass-card-dark rounded-2xl p-4 active:scale-[0.98] transition-all cursor-pointer hover:border-cyan-400/30"
          data-purpose="hero-sober-counter"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center hero-glow-ring border border-cyan-500/40 shrink-0">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" fill="none" r="28" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="3" />
                  <circle cx="32" cy="32" fill="none" r="28" stroke="url(#cyan-gradient-app1)" strokeDasharray="175.9" strokeDashoffset="40" strokeLinecap="round" strokeWidth="3.5" />
                  <defs>
                    <linearGradient id="cyan-gradient-app1" x1="0%" x2="100%" y1="0%" y2="100%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.527.82-1.109 2.063-1.558 3.528-1.025 3.34-1.348 6.44-1.348 7.424 0 .34.02.665.059.972A4.982 4.982 0 017 14c-1.332 0-2.528-.521-3.414-1.369a1 1 0 00-1.637.75C2.08 15.342 3.86 18 7.5 18c4.694 0 7.5-3.358 7.5-8 0-2.316-.945-4.52-1.92-6.19a9.55 9.55 0 00-1.685-2.257z" fillRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-[11px] font-medium tracking-wide uppercase text-slate-400">Your Clean Time</p>
                <div className="flex items-baseline space-x-1.5">
                  <span className="text-2xl font-black tracking-tight text-white text-glow-cyan tabular-nums">34 Days</span>
                  <span className="text-xs font-semibold text-cyan-400">Clean</span>
                </div>
                <p className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-medium mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Milestone: 1 Month Token Earned!
                </p>
              </div>
            </div>
            <div className="text-slate-500 pr-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </section>

        {/* Action Navigation Grid (2x2) */}
        <section className="grid grid-cols-2 gap-3" data-purpose="quick-actions-grid">
          <article
            onClick={() => navigate('intake-rules', 'push')}
            className="glass-card-dark rounded-2xl p-4 flex flex-col justify-between h-[126px] relative overflow-hidden group cursor-pointer active:scale-[0.975] transition-all hover:border-blue-400/30"
          >
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all" />
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight leading-tight">Intake &amp; Housing</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">Apply, upload IDs, sign rules</p>
            </div>
          </article>

          <article
            onClick={() => navigate('meetings-finder', 'push')}
            className="glass-card-dark rounded-2xl p-4 flex flex-col justify-between h-[126px] relative overflow-hidden group cursor-pointer active:scale-[0.975] transition-all hover:border-purple-400/30"
          >
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all" />
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight leading-tight">Meetings</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">AA / NA / CA near you</p>
            </div>
          </article>

          <article
            onClick={() => navigate('resources-guide', 'push')}
            className="glass-card-dark rounded-2xl p-4 flex flex-col justify-between h-[126px] relative overflow-hidden group cursor-pointer active:scale-[0.975] transition-all hover:border-emerald-400/30"
          >
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all" />
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight leading-tight">Resources</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">10-Step Guide &amp; Nashville directory</p>
            </div>
          </article>

          <article
            onClick={() => navigate('ai-coach', 'push')}
            className="glass-card-dark rounded-2xl p-4 flex flex-col justify-between h-[126px] relative overflow-hidden group cursor-pointer active:scale-[0.975] transition-all hover:border-cyan-400/30"
          >
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-all" />
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight leading-tight">AI Coach &amp; Voice</h3>
              <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">24/7 AI chat &amp; live voice</p>
            </div>
          </article>
        </section>

        {/* Daily Inspiration Card */}
        <section
          onClick={() => setThoughtExpanded((v) => !v)}
          className="relative rounded-2xl overflow-hidden p-4 border border-amber-500/20 active:scale-[0.98] transition-all cursor-pointer group"
          data-purpose="daily-thought-card"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-transparent pointer-events-none" />
          <div className="absolute -top-12 -right-8 w-32 h-32 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex items-start space-x-3.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-bold tracking-wider uppercase text-amber-300">Today's Thought</span>
                <span className="text-[10px] text-slate-400">• Day 34</span>
              </div>
              <p className="text-sm font-medium text-slate-100 italic leading-snug">
                “Progress, not perfection. Keep showing up.”
              </p>
              {thoughtExpanded && (
                <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between text-xs text-amber-200/90">
                  <span>Ready for your evening journal?</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('daily-checkin', 'slide_up');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-200 font-semibold hover:bg-amber-400/30"
                  >
                    Check In →
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Quick Access Strip to Chores & Sponsors */}
        <section className="grid grid-cols-2 gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => navigate('community-chores', 'push')}
            className="glass-card-dark rounded-xl px-3.5 py-2.5 flex items-center justify-between text-left hover:border-cyan-400/30 transition"
          >
            <div>
              <span className="text-xs font-semibold text-white block">House Chores</span>
              <span className="text-[10px] text-slate-400">Creekside Roster</span>
            </div>
            <span className="text-xs text-cyan-400 font-bold">→</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('sponsors-directory', 'push')}
            className="glass-card-dark rounded-xl px-3.5 py-2.5 flex items-center justify-between text-left hover:border-emerald-400/30 transition"
          >
            <div>
              <span className="text-xs font-semibold text-white block">Mentors</span>
              <span className="text-[10px] text-slate-400">Sponsors &amp; Peers</span>
            </div>
            <span className="text-xs text-emerald-400 font-bold">→</span>
          </button>
        </section>

        {/* Steadfast Harbor Urge-Surfing Focus Game Card */}
        <section>
          <button
            type="button"
            onClick={() => navigate('steadfast-game', 'push')}
            className="w-full rounded-2xl p-3.5 border border-amber-400/30 bg-[#0b1f2c] hover:border-amber-300/60 transition flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 6.5 14 10l3.5 2L14 14l-2 3.5L10 14l-3.5-2L10 10l2-3.5Z" fill="currentColor" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-amber-100 block truncate">
                  Steadfast Harbor · Urge-Surfing Game
                </span>
                <span className="text-[11px] text-slate-300 block truncate">
                  {bestRunScore > 0
                    ? `Personal Best: ${bestRunScore.toLocaleString()} · Full-screen focus crossing`
                    : 'Ride out a craving · Guide the lantern skiff to Dry Ground'}
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-300 pl-2 shrink-0">Play →</span>
          </button>
        </section>
      </div>

      {/* Bottom Tab Navigation Bar */}
      <nav
        className="absolute bottom-0 inset-x-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/10 px-4 pt-2.5 pb-6 z-30 flex justify-around items-center"
        data-purpose="bottom-tab-bar"
      >
        <button type="button" aria-label="Home screen" className="flex flex-col items-center group py-1">
          <div className="w-9 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
          </div>
          <span className="text-[10px] font-semibold text-cyan-400 mt-1 tracking-tight whitespace-nowrap">Home</span>
        </button>

        <button
          type="button"
          aria-label="Recovery Hub"
          onClick={() => navigate('resident-home', 'none')}
          className="flex flex-col items-center group py-1 text-slate-400 hover:text-slate-200 transition"
        >
          <svg className="w-5 h-5 my-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1 tracking-tight whitespace-nowrap">Recovery</span>
        </button>

        <button
          type="button"
          aria-label="Meetings Finder"
          onClick={() => navigate('meetings-finder', 'none')}
          className="flex flex-col items-center group py-1 text-slate-400 hover:text-slate-200 transition"
        >
          <svg className="w-5 h-5 my-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1 tracking-tight whitespace-nowrap">Meetings</span>
        </button>

        <button
          type="button"
          aria-label="Resources library"
          onClick={() => navigate('media-library', 'none')}
          className="flex flex-col items-center group py-1 text-slate-400 hover:text-slate-200 transition"
        >
          <svg className="w-5 h-5 my-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1 tracking-tight whitespace-nowrap">Resources</span>
        </button>

        <button
          type="button"
          aria-label="More Options"
          onClick={() => navigate('approach-2-focused', 'none')}
          className="flex flex-col items-center group py-1 text-slate-400 hover:text-slate-200 transition"
        >
          <svg className="w-5 h-5 my-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1 tracking-tight whitespace-nowrap">More</span>
        </button>
      </nav>

      {/* iOS Home Indicator */}
      <div className="absolute bottom-1.5 inset-x-0 flex justify-center z-40 pointer-events-none">
        <div className="w-32 h-1 bg-slate-500/60 rounded-full" />
      </div>

      {/* Resident Profile Quick Drawer */}
      {showProfileModal && (
        <div
          className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            className="w-full bg-slate-900 border-t border-white/10 rounded-t-3xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Jordan Davis</h3>
                <p className="text-xs text-slate-400">Creekside House · Room 1A · Nashville, TN</p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  navigate('messaging', 'push');
                }}
                className="p-3 rounded-xl bg-slate-800 text-white font-semibold hover:bg-slate-700 text-left"
              >
                Messages &amp; Sponsor
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  navigate('approach-3-wellness', 'push');
                }}
                className="p-3 rounded-xl bg-slate-800 text-cyan-300 font-semibold hover:bg-slate-700 text-left"
              >
                Wellness View
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  navigate('daily-checkin', 'slide_up');
                }}
                className="p-3 rounded-xl bg-slate-800 text-emerald-300 font-semibold hover:bg-slate-700 text-left"
              >
                Evening Check-In
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  navigate('requests-feedback', 'push');
                }}
                className="p-3 rounded-xl bg-slate-800 text-amber-300 font-semibold hover:bg-slate-700 text-left"
              >
                Requests &amp; Grievance
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  navigate('admin-dashboard', 'push');
                }}
                className="col-span-2 p-3 rounded-xl bg-emerald-900/60 border border-emerald-500/30 text-emerald-200 font-semibold hover:bg-emerald-900 text-center"
              >
                Open House Overview (Admin Portal)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
