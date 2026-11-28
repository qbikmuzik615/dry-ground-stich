import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

export const ResidentHome: React.FC = () => {
  const { navigate, rulesSigned, notifications, showToast } = useApp();
  const [showDevotional, setShowDevotional] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-28">
        {/* MainHeader */}
        <header className="px-5 pt-3 pb-2 flex items-center justify-between" data-purpose="app-header">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-sand-200/80 p-0.5 flex items-center justify-center shadow-sm overflow-hidden shrink-0">
              <DryGroundLogo className="w-full h-full rounded-lg" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-brand-900 leading-tight">Dry Ground</h1>
              <p className="text-[10px] font-semibold text-brand-600 tracking-tight uppercase">
                Men&apos;s Sober Living • Nashville
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2.5">
            <button
              aria-label="Notifications"
              type="button"
              onClick={() => navigate('notifications', 'push')}
              className="relative w-9 h-9 rounded-full bg-white border border-sand-200 flex items-center justify-center text-slate-600 hover:bg-sand-50 transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-terracotta-500 ring-2 ring-white" />
              )}
            </button>
            <button
              aria-label="User Profile"
              type="button"
              onClick={() => navigate('messaging', 'push')}
              className="w-9 h-9 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center text-brand-800 font-semibold text-xs shadow-sm hover:ring-2 hover:ring-brand-500/30 transition-all"
            >
              JD
            </button>
          </div>
        </header>

        {/* HeroGreetingSection */}
        <section className="px-5 pt-3 pb-2" data-purpose="hero-greeting">
          <div className="flex items-baseline space-x-1.5">
            <h2 className="text-2xl font-extrabold text-brand-900 tracking-tight">Good morning, Jordan</h2>
            <span className="text-xl">👋</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-600 mt-1 font-medium leading-relaxed">
            Structured sober living for men in Nashville, TN (Creekside • Whitaker • Benzing). One day at a time.
          </p>
        </section>

        {/* RecoveryProgressCard */}
        <section className="px-5 pt-3" data-purpose="recovery-metrics">
          <div className="relative overflow-hidden rounded-3xl bg-white border border-sand-200 p-5 shadow-card sunburst-gradient">
            <div className="absolute -right-6 -bottom-6 w-36 h-36 opacity-10 pointer-events-none text-brand-900">
              <svg fill="currentColor" viewBox="0 0 200 200">
                <path d="M0 160 Q 50 110, 100 140 T 200 120 L 200 200 L 0 200 Z" />
                <path d="M20 180 Q 70 140, 130 160 T 200 150 L 200 200 L 0 200 Z" opacity="0.6" />
              </svg>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative w-20 h-20 rounded-full badge-ring p-[5px] flex items-center justify-center shadow-inner shrink-0">
                  <div className="w-full h-full bg-[#FAF8F5] rounded-full flex flex-col items-center justify-center text-center p-1 shadow-sm">
                    <span className="text-2xl font-black text-brand-800 leading-none tabular-nums">24</span>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mt-0.5">Days Clean</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="inline-flex items-center space-x-1 bg-brand-50 border border-brand-200/70 text-brand-700 px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-1">
                    <svg className="w-3 h-3 text-brand-600" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.316.492-.53 1.053-.66 1.62-.317 1.393-.16 2.825.26 4.148.068.21.141.417.218.621.134.356.28.706.438 1.05.105.228.053.498-.124.675a.75.75 0 01-.848.127 5.992 5.992 0 01-2.316-2.028 1 1 0 00-1.688.94c.38 1.488 1.258 2.8 2.456 3.693a7.487 7.487 0 004.595 1.64c3.42 0 6.27-2.678 6.46-6.096.1-1.796-.53-3.52-1.745-4.839a9.14 9.14 0 00-4.826-2.435z" fillRule="evenodd" />
                    </svg>
                    <span>Milestone Month 1</span>
                  </div>
                  <p className="text-xs font-semibold text-brand-900 leading-snug">&quot;Keep going. Progress is progress.&quot;</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-normal">Next badge: 30 Days Token</p>
                </div>
              </div>
              <button
                aria-label="View Sobriety Details"
                type="button"
                onClick={() => navigate('goals-habits', 'push')}
                className="text-slate-400 hover:text-brand-700 transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="m8.25 4.5 7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="mt-4 pt-3 border-t border-sand-100 grid grid-cols-2 gap-2.5">
              <div
                onClick={() => navigate('life-goals', 'push')}
                className="bg-sand-50/80 rounded-xl p-2.5 flex items-center space-x-2.5 border border-sand-200/60 cursor-pointer hover:border-brand-300 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs">
                  4
                </div>
                <div className="leading-tight">
                  <span className="block text-[11px] font-bold text-slate-800">Step 4</span>
                  <span className="text-[10px] text-slate-500 font-medium">12-Step Progress</span>
                </div>
              </div>
              <div
                onClick={() => navigate('goals-habits', 'push')}
                className="bg-sand-50/80 rounded-xl p-2.5 flex items-center space-x-2.5 border border-sand-200/60 cursor-pointer hover:border-brand-300 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="leading-tight">
                  <span className="block text-[11px] font-bold text-slate-800">On Track</span>
                  <span className="text-[10px] text-emerald-700 font-medium">Daily Goals Met</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AIAssistantCard */}
        <section className="px-5 pt-3.5" data-purpose="ai-recovery-companion">
          <div className="rounded-2xl bg-gradient-to-r from-brand-800 via-brand-700 to-brand-800 text-white p-4 shadow-elevated relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-emerald-300">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h3 className="text-sm font-bold text-white tracking-tight">Recovery Coach</h3>
                    <span className="bg-emerald-400/25 text-emerald-200 text-[10px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                      AI
                    </span>
                  </div>
                  <p className="text-[11px] text-brand-100 font-normal mt-0.5">Available 24/7 for support &amp; cravings</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('approach-3-wellness', 'push')}
                className="bg-white hover:bg-brand-50 text-brand-800 text-xs font-bold px-3 py-1.5 rounded-xl shadow transition-all active:scale-95 flex items-center space-x-1"
              >
                <span>Talk</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="m8.25 4.5 7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* TodayActionList */}
        <section className="px-5 pt-5" data-purpose="daily-actions">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-bold text-brand-900 tracking-tight">Today in Your Recovery</h3>
            <span className="text-[11px] font-semibold text-brand-600">Friday, Oct 24</span>
          </div>
          <div className="space-y-2.5">
            {/* Daily Devotional */}
            <div
              onClick={() => setShowDevotional(true)}
              className="bg-white rounded-2xl p-3.5 border border-sand-200 shadow-soft flex items-center justify-between hover:border-brand-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Daily Devotional</h4>
                  <p className="text-[11px] text-slate-500 font-normal">A new reflection: &quot;Courage to change&quot;</p>
                </div>
              </div>
              <button
                aria-label="Open Daily Devotional"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDevotional(true);
                }}
                className="w-7 h-7 rounded-full bg-sand-50 flex items-center justify-center text-slate-400 hover:text-brand-700"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="m8.25 4.5 7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Meetings Near You */}
            <div
              onClick={() => navigate('meetings-finder', 'push')}
              className="bg-white rounded-2xl p-3.5 border border-sand-200 shadow-soft flex items-center justify-between hover:border-brand-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center border border-brand-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center space-x-1.5">
                    <h4 className="text-xs font-bold text-slate-800">Meetings Near You</h4>
                    <span className="bg-brand-100 text-brand-800 text-[10px] font-semibold px-1.5 py-0.5 rounded">AA/NA/CA</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-normal">7:00 PM • Midtown Group (1.2 mi)</p>
                </div>
              </div>
              <button
                aria-label="Open Meeting Finder"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('meetings-finder', 'push');
                }}
                className="w-7 h-7 rounded-full bg-sand-50 flex items-center justify-center text-slate-400 hover:text-brand-700"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="m8.25 4.5 7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* House Handbook & Rules */}
            <div
              onClick={() => navigate('intake-rules', 'push')}
              className="bg-white rounded-2xl p-3.5 border border-sand-200 shadow-soft flex items-center justify-between hover:border-brand-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-sand-100 text-slate-700 flex items-center justify-center border border-sand-200">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">House Handbook &amp; Rules</h4>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${rulesSigned ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <p className={`text-[11px] font-semibold ${rulesSigned ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {rulesSigned ? 'Signed & Approved' : 'Signature Required'}
                    </p>
                  </div>
                </div>
              </div>
              <button
                aria-label="Open House Handbook"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('intake-rules', 'push');
                }}
                className="w-7 h-7 rounded-full bg-sand-50 flex items-center justify-center text-slate-400 hover:text-brand-700"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="m8.25 4.5 7.5 7.5-7.5 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Weekly Self Check-In */}
            <div
              onClick={() => navigate('daily-checkin', 'push')}
              className="bg-white rounded-2xl p-3.5 border border-sand-200 shadow-soft flex items-center justify-between hover:border-brand-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center space-x-3.5">
                <div className="w-10 h-10 rounded-xl bg-terracotta-50 text-terracotta-600 flex items-center justify-center border border-terracotta-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Weekly Self Check-In</h4>
                  <p className="text-[11px] text-terracotta-600 font-semibold">Due Sunday by 8 PM</p>
                </div>
              </div>
              <button
                aria-label="Start Check-in"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('daily-checkin', 'push');
                }}
                className="px-2.5 py-1 text-[11px] font-bold text-brand-700 bg-brand-50 border border-brand-200 rounded-lg hover:bg-brand-100 transition-all"
              >
                Start
              </button>
            </div>
          </div>
        </section>

        {/* IntakeOnboardingChecklist */}
        <section className="px-5 pt-5" data-purpose="intake-checklist">
          <div className="bg-white rounded-3xl p-4 border border-sand-200 shadow-soft">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-brand-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-900">Intake Progress</h3>
              </div>
              <span className="text-[11px] font-bold text-brand-700 tabular-nums">
                {rulesSigned ? '3 of 5 complete' : '2 of 5 complete'}
              </span>
            </div>
            <div className="w-full bg-sand-100 h-2 rounded-full overflow-hidden mb-3.5">
              <div
                className="bg-brand-600 h-full rounded-full transition-all duration-500"
                style={{ width: rulesSigned ? '60%' : '40%' }}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-1 border-b border-sand-50">
                <div className="flex items-center space-x-2.5">
                  <div className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fillRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-xs font-medium text-slate-500 line-through">Create resident account</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">Done</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-sand-50">
                <div className="flex items-center space-x-2.5">
                  <div className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                      <path clipRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fillRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-xs font-medium text-slate-500 line-through">Complete intake application</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">Done</span>
              </div>
              <div
                onClick={() => navigate('intake-rules', 'push')}
                className="flex items-center justify-between py-1 border-b border-sand-50 cursor-pointer hover:bg-sand-50 rounded px-1 -mx-1"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-5 h-5 rounded-full border-2 border-brand-500 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-brand-500" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">Upload State ID or Documents</span>
                </div>
                <span className="text-[11px] font-bold text-brand-600">Pending</span>
              </div>
              <div
                onClick={() => navigate('intake-rules', 'push')}
                className="flex items-center justify-between py-1 border-b border-sand-50 cursor-pointer hover:bg-sand-50 rounded px-1 -mx-1"
              >
                <div className="flex items-center space-x-2.5">
                  {rulesSigned ? (
                    <div className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path clipRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" fillRule="evenodd" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                  )}
                  <span className={`text-xs ${rulesSigned ? 'line-through text-slate-500 font-medium' : 'font-normal text-slate-600'}`}>
                    Review &amp; sign house rules
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">{rulesSigned ? 'Done' : 'Next'}</span>
              </div>
              <div
                onClick={() => showToast('Scheduled: Friday 7:00 PM with House Manager Marcus')}
                className="flex items-center justify-between py-1 cursor-pointer hover:bg-sand-50 rounded px-1 -mx-1"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-5 h-5 rounded-full border-2 border-slate-300" />
                  <span className="text-xs font-normal text-slate-600">Meet with house manager</span>
                </div>
                <span className="text-[11px] text-slate-400">Step 5</span>
              </div>
            </div>
          </div>
        </section>

        {/* EncouragementFooterQuote */}
        <section className="px-7 pt-4 pb-2 text-center" data-purpose="encouragement-quote">
          <blockquote className="italic text-xs font-serif text-slate-500 leading-relaxed">
            &quot;Recovery didn’t open the gates of heaven and let me in. It opened the gates of hell and let me out.&quot;
          </blockquote>
        </section>
      </div>

      {/* FloatingAddAction */}
      <div className="absolute bottom-[66px] left-1/2 -translate-x-1/2 z-40">
        <button
          aria-label="Quick Check-In or Log Entry"
          type="button"
          onClick={() => navigate('daily-checkin', 'slide_up')}
          className="w-13 h-13 p-3.5 rounded-full bg-brand-700 hover:bg-brand-800 active:scale-95 text-white shadow-xl shadow-brand-900/30 flex items-center justify-center transition-all border-4 border-[#FAF8F5]"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path d="M12 4.5v15m7.5-7.5h-15" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* BottomNavigationBar */}
      <nav
        className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-sand-200/80 px-4 pt-2.5 pb-5 flex items-center justify-between z-30"
        data-purpose="bottom-navigation"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-1-home', 'none');
          }}
          className="flex flex-col items-center flex-1 text-brand-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span className="text-[10px] font-bold mt-1">Home</span>
        </a>

        <a
          href="#meetings"
          onClick={(e) => {
            e.preventDefault();
            navigate('meetings-finder', 'none');
          }}
          className="flex flex-col items-center flex-1 text-slate-500 hover:text-brand-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1">Meetings</span>
        </a>

        <div aria-hidden="true" className="w-12 shrink-0" />

        <a
          href="#resources"
          onClick={(e) => {
            e.preventDefault();
            navigate('media-library', 'none');
          }}
          className="flex flex-col items-center flex-1 text-slate-500 hover:text-brand-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1">Resources</span>
        </a>

        <a
          href="#more"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-2-focused', 'none');
          }}
          className="flex flex-col items-center flex-1 text-slate-500 hover:text-brand-700 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-[10px] font-medium mt-1">More</span>
        </a>
      </nav>

      {/* iOSHomeIndicator */}
      <div className="w-32 h-1 bg-slate-900/30 rounded-full absolute bottom-1.5 left-1/2 -translate-x-1/2 z-40 pointer-events-none" />

      {/* Daily Devotional Modal */}
      {showDevotional && (
        <div
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowDevotional(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                Morning Reflection
              </span>
              <button
                type="button"
                onClick={() => setShowDevotional(false)}
                className="w-8 h-8 rounded-full bg-sand-100 text-slate-600 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <h3 className="text-lg font-bold text-brand-900 font-serif">&quot;Courage to Change&quot;</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Recovery asks only for today. We do not need to solve next year&apos;s challenges before breakfast—only to stay honest, complete our morning duty, and reach out if our footing feels uncertain.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowDevotional(false);
                  navigate('media-library', 'push');
                }}
                className="flex-1 py-2.5 rounded-xl bg-brand-700 text-white text-xs font-bold"
              >
                Listen in Audio Library
              </button>
              <button
                type="button"
                onClick={() => setShowDevotional(false)}
                className="px-4 py-2.5 rounded-xl bg-sand-100 text-brand-900 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
