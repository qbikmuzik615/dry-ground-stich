import React, { useState } from 'react';
import { IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

export const Approach2FocusedHome: React.FC = () => {
  const { navigate, rulesSigned, notifications, showToast } = useApp();
  const [activeSheet, setActiveSheet] = useState<'services' | 'feedback' | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="w-full h-full bg-slate-50 text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="light" />

      {/* BrandHeader */}
      <nav className="px-5 py-3 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 shadow-sm z-20">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-portal-600 to-purple-500 flex items-center justify-center shadow-md shadow-portal-500/20">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-slate-900 leading-tight">Dry Ground</span>
            <span className="text-[11px] font-semibold tracking-wide text-portal-600 uppercase">Recovery</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => navigate('notifications', 'push')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center relative text-slate-600"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-portal-500 rounded-full ring-2 ring-white" />
            )}
          </button>
          <button
            type="button"
            aria-label="Resident Profile"
            onClick={() => navigate('sponsors-directory', 'push')}
            className="w-9 h-9 rounded-full bg-portal-100 border border-portal-200 flex items-center justify-center text-portal-700 font-bold text-xs shadow-inner"
          >
            <svg className="w-4 h-4 text-portal-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </button>
        </div>
      </nav>

      {/* MainScrollableContent */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-24 space-y-4">
        <section className="px-1 pt-1" data-purpose="greeting">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
            Welcome to<br />Dry Ground Recovery
          </h1>
          <p className="text-[12px] font-medium text-slate-500 mt-1">
            Recovery Housing Support, Resources &amp; Services
          </p>
        </section>

        {/* HeroIntakeBanner */}
        <section className="w-full" data-purpose="hero-intake-banner">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-portal-600 via-purple-600 to-indigo-600 p-4 text-white shadow-lg shadow-portal-500/25">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
            <div className="relative flex items-center justify-between gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/25">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
              <div className="flex-1 min-w-0 pr-1">
                <h2 className="text-base font-bold leading-tight">Start Your Intake</h2>
                <p className="text-[11.5px] text-purple-100 font-normal mt-0.5 leading-snug">
                  Apply for housing, upload your IDs, review and sign rules.
                </p>
              </div>
              <button
                type="button"
                aria-label="Go to Intake"
                onClick={() => navigate('intake-rules', 'push')}
                className="w-9 h-9 rounded-full bg-white text-portal-700 flex items-center justify-center shrink-0 shadow hover:bg-purple-50 transition active:scale-95"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        {/* ModularQuickAccessGrid */}
        <section aria-label="Quick Access Services" data-purpose="quick-access-grid">
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => navigate('resources-guide', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-portal-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">How To Guide</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">10-step handbook</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('resources-guide', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">Services</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">Food, bus pass, UBER</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('admin-dashboard', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">Admin Portal</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">House overview</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('meetings-finder', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">Meetings</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">AA / NA / CA map</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('intake-rules', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">Rules</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">Agreements &amp; policy</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('requests-feedback', 'push')}
              className="bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm flex flex-col items-center text-center transition hover:border-portal-300 active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </div>
              <span className="text-[12px] font-bold text-slate-800 leading-tight">Grievance</span>
              <span className="text-[10px] text-slate-400 mt-1 leading-tight">Passes &amp; feedback</span>
            </button>
          </div>
        </section>

        {/* ChecklistSection */}
        <section className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm" data-purpose="onboarding-checklist">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-portal-50 text-portal-600 flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                </svg>
              </div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Getting Started</h3>
            </div>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 tabular-nums">
              {rulesSigned ? '3 of 5 complete' : '2 of 5 complete'}
            </span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-3">
            <div
              className="bg-gradient-to-r from-portal-600 to-purple-500 h-full rounded-full transition-all duration-500"
              style={{ width: rulesSigned ? '60%' : '40%' }}
            />
          </div>
          <div className="divide-y divide-slate-100 text-[13px]">
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-slate-500 line-through font-medium">Create your account</span>
              </div>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-slate-500 line-through font-medium">Complete intake application</span>
              </div>
            </div>
            <div
              onClick={() => navigate('intake-rules', 'push')}
              className="py-2.5 flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full border-2 border-portal-500 bg-white flex items-center justify-center shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-portal-500" />
                </div>
                <span className="text-slate-800 font-semibold">Upload required ID(s)</span>
              </div>
              <span className="text-[11px] font-semibold text-portal-600 bg-portal-50 px-2 py-0.5 rounded-md flex items-center space-x-1">
                <span>Next</span>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                </svg>
              </span>
            </div>
            <div
              onClick={() => navigate('intake-rules', 'push')}
              className="py-2.5 flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${rulesSigned ? 'bg-emerald-500 text-white' : 'border border-slate-300 bg-white'}`}>
                  {rulesSigned && (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className={rulesSigned ? 'text-slate-500 line-through font-medium' : 'text-slate-600 font-medium'}>
                  Review &amp; sign house rules
                </span>
              </div>
              <svg className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
            <div
              onClick={() => navigate('community-chores', 'push')}
              className="py-2.5 flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="w-5 h-5 rounded-full border border-slate-300 bg-white shrink-0" />
                <span className="text-slate-600 font-medium">Meet with house manager</span>
              </div>
              <svg className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavigationBar */}
      <nav className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-2 shadow-sm z-40">
        <div className="flex items-center justify-around relative">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigate('approach-1-home', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 py-1 text-portal-600 group"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span className="text-[10px] font-bold mt-1 tracking-tight">Home</span>
          </a>

          <a
            href="#intake"
            onClick={(e) => {
              e.preventDefault();
              navigate('intake-rules', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 py-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] font-medium mt-1 tracking-tight">Intake</span>
          </a>

          <div className="relative -top-4 flex justify-center items-center">
            <button
              type="button"
              aria-label="Add or Quick Actions"
              onClick={() => navigate('daily-checkin', 'slide_up')}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-portal-600 to-purple-600 text-white shadow-lg shadow-portal-600/40 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform border-[3px] border-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <a
            href="#meetings"
            onClick={(e) => {
              e.preventDefault();
              navigate('meetings-finder', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 py-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] font-medium mt-1 tracking-tight">Meetings</span>
          </a>

          <a
            href="#more"
            onClick={(e) => {
              e.preventDefault();
              navigate('community-chores', 'push');
            }}
            className="flex flex-col items-center justify-center w-14 py-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] font-medium mt-1 tracking-tight">More</span>
          </a>
        </div>
        <div className="w-32 h-1 bg-slate-300 rounded-full mx-auto mt-2" />
      </nav>

      {/* Services or Feedback Modal */}
      {activeSheet && (
        <div
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setActiveSheet(null)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {activeSheet === 'services' ? 'Resident Support Services' : 'Submit House Feedback'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveSheet(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            {activeSheet === 'services' ? (
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">WeGo Transit Route 52 Pass</p>
                    <p className="text-slate-500">Active through end of month</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      showToast('Transit Pass QR displayed for boarding');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-portal-600 text-white font-semibold"
                  >
                    Open Pass
                  </button>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">Meeting Ride Voucher (Uber)</p>
                    <p className="text-slate-500">For verified evening meetings</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSheet(null);
                      showToast('Ride assist request sent to Marcus D.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold"
                  >
                    Request
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  rows={4}
                  placeholder="Share a house suggestion, maintenance note, or confidential concern..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:border-portal-500 focus:ring-portal-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    setFeedbackText('');
                    showToast('Feedback submitted confidentially to House Management');
                  }}
                  className="w-full py-2.5 rounded-xl bg-portal-600 text-white text-xs font-bold"
                >
                  Submit Confidentially
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
