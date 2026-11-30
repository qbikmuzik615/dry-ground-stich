import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

export const Approach3WellnessHome: React.FC = () => {
  const { navigate, notifications } = useApp();
  const [showCompanionChat, setShowCompanionChat] = useState(false);
  const [showDevotionalModal, setShowDevotionalModal] = useState(false);
  const [companionMessages, setCompanionMessages] = useState([
    {
      id: 'c1',
      sender: 'ai',
      text: 'Good evening, Jordan. I am here anytime you want to talk through cravings, step work, or evening stress. What is on your mind tonight?',
    },
  ]);
  const [companionInput, setCompanionInput] = useState('');
  const unreadCount = notifications.filter((n) => n.unread).length;

  const sendCompanionPrompt = (promptText?: string) => {
    const text = (promptText ?? companionInput).trim();
    if (!text) return;
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text };
    let reply =
      'Take one slow breath in for 4 seconds, hold for 4, and exhale for 6. Remember: feelings crest like waves and pass. Calling Marcus or heading to the 7:00 PM Midtown meeting can anchor your evening.';
    if (text.toLowerCase().includes('anxiety')) {
      reply =
        'Evening anxiety is very common in early recovery. Try the 5-4-3-2-1 grounding exercise right where you are at Creekside, make a cup of tea, and check in with Brandon or Dave K. if it lingers.';
    } else if (text.toLowerCase().includes('step')) {
      reply =
        'Step 4 takes courage—progress is progress. Keep your inventory honest and concise, and bring your questions to Sunday’s 3:00 PM session with Sponsor Mark T.';
    }
    setCompanionMessages((prev) => [
      ...prev,
      userMsg,
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: reply },
    ]);
    if (!promptText) setCompanionInput('');
  };

  return (
    <div className="w-full h-full bg-sand-50 text-earth-900 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      {/* TopBar */}
      <header
        className="sticky top-0 z-40 bg-sand-50/90 backdrop-blur-md px-5 pt-2 pb-3 border-b border-earth-200/50 shrink-0"
        data-purpose="top-navigation"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <DryGroundLogo className="w-9 h-9 rounded-lg border border-earth-200/80 shadow-sm bg-white p-0.5" />
            <div>
              <div className="text-[14px] font-bold tracking-tight text-earth-800 leading-tight uppercase">Dry Ground</div>
              <div className="text-[10px] font-medium tracking-wider text-earth-500 uppercase">Recovery Housing</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              aria-label="Notifications"
              type="button"
              onClick={() => navigate('notifications', 'push')}
              className="relative w-9 h-9 rounded-full bg-white flex items-center justify-center border border-earth-200 text-earth-700 hover:bg-earth-50 transition active:scale-95 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-terracotta-500 ring-2 ring-white" />
              )}
            </button>
            <button
              aria-label="Profile Account"
              type="button"
              onClick={() => navigate('life-goals', 'push')}
              className="w-9 h-9 rounded-full bg-earth-200/80 p-0.5 border border-earth-300 flex items-center justify-center text-earth-700 hover:ring-2 hover:ring-earth-400 transition active:scale-95"
            >
              <span className="text-xs font-semibold text-earth-800">JD</span>
            </button>
          </div>
        </div>
      </header>

      {/* MainContent */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pt-4 pb-28 space-y-6">
        {/* HeroGreeting */}
        <section
          className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#e3ece4] via-[#f1eee6] to-[#fbf8f3] border border-earth-200/80 p-5 shadow-sm"
          data-purpose="greeting-banner"
        >
          <div className="absolute -right-4 -bottom-2 pointer-events-none opacity-85 w-48 h-32">
            <svg className="w-full h-full" fill="none" viewBox="0 0 200 130">
              <circle cx="140" cy="55" fill="#FAD1B5" r="28" />
              <line stroke="#F6BD94" strokeLinecap="round" strokeWidth="2.5" x1="140" x2="140" y1="18" y2="10" />
              <line stroke="#F6BD94" strokeLinecap="round" strokeWidth="2.5" x1="168" x2="174" y1="28" y2="22" />
              <line stroke="#F6BD94" strokeLinecap="round" strokeWidth="2.5" x1="112" x2="106" y1="28" y2="22" />
              <path d="M20 130 C70 90, 130 95, 200 130 Z" fill="#B3CBBC" fillOpacity="0.5" />
              <path d="M60 130 C120 80, 160 100, 220 130 Z" fill="#88A893" fillOpacity="0.6" />
              <path d="M-10 130 C50 105, 110 105, 180 130 Z" fill="#587A67" fillOpacity="0.75" />
            </svg>
          </div>
          <div className="relative z-10 max-w-[270px]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/70 border border-earth-200 text-earth-700 text-[11px] font-medium mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta-500" />
              Today’s Focus • Nashville
            </span>
            <h1 className="font-serif-title text-2xl leading-tight font-normal text-earth-900">
              Good morning, <br />
              <span className="font-semibold italic text-earth-800">Jordan.</span>
            </h1>
            <p className="text-xs text-earth-600 mt-2 font-normal leading-relaxed">
              Keep going. Recovery is a journey, not a race. One breath, one step at a time.
            </p>
          </div>
        </section>

        {/* MilestoneAndStats */}
        <section className="space-y-3" data-purpose="recovery-metrics">
          <div
            onClick={() => navigate('goals-habits', 'push')}
            className="bg-white rounded-3xl p-5 border border-earth-200/80 shadow-card flex items-center justify-between gap-4 cursor-pointer hover:border-earth-300 transition"
          >
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90 transform" viewBox="0 0 100 100">
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#EFF3EE" strokeWidth="8" />
                <circle cx="50" cy="50" fill="transparent" r="40" stroke="#476856" strokeDasharray="251.2" strokeDashoffset="65" strokeLinecap="round" strokeWidth="8" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold tracking-tight text-earth-800 leading-none tabular-nums">34</span>
                <span className="text-[10px] font-medium text-earth-600 mt-0.5 tracking-tight uppercase">Days Clean</span>
              </div>
            </div>
            <div className="flex-1 pr-1">
              <div className="flex items-center gap-1.5 text-earth-600 text-xs font-medium mb-1">
                <svg className="w-3.5 h-3.5 text-earth-500" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
                <span>Keep moving forward</span>
              </div>
              <p className="text-xs text-earth-700 leading-snug">
                Progress is progress. You are 7 days away from your <strong className="text-earth-900 font-semibold">40-Day Oak Milestone</strong>.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[11px] font-semibold text-earth-600 bg-earth-50 px-2 py-0.5 rounded-md border border-earth-200">
                  Phase 1 Resident
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div
              onClick={() => navigate('media-library', 'push')}
              className="bg-white rounded-2xl p-4 border border-earth-200/80 shadow-card flex flex-col justify-between cursor-pointer hover:border-earth-300 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-xl bg-earth-100 flex items-center justify-center text-earth-700">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <span className="text-[10px] font-semibold text-earth-500 uppercase tracking-wide">Program</span>
              </div>
              <div>
                <div className="text-lg font-bold text-earth-900">Step 4</div>
                <div className="text-xs text-earth-500">(12 Steps Study)</div>
              </div>
            </div>

            <div
              onClick={() => navigate('life-goals', 'push')}
              className="bg-white rounded-2xl p-4 border border-earth-200/80 shadow-card flex flex-col justify-between cursor-pointer hover:border-earth-300 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-xl bg-terracotta-100 flex items-center justify-center text-terracotta-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <line x1="18" x2="18" y1="20" y2="10" />
                    <line x1="12" x2="12" y1="20" y2="4" />
                    <line x1="6" x2="6" y1="20" y2="14" />
                  </svg>
                </div>
                <span className="text-[10px] font-semibold text-terracotta-600 uppercase tracking-wide">Status</span>
              </div>
              <div>
                <div className="text-lg font-bold text-earth-900">On Track</div>
                <div className="text-xs text-earth-500">Your Goals • 100%</div>
              </div>
            </div>
          </div>
        </section>

        {/* AiRecoveryCompanion */}
        <section data-purpose="ai-recovery-companion">
          <div
            onClick={() => navigate('ai-coach', 'push')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-earth-700 to-earth-800 text-white p-4 shadow-md transition hover:shadow-lg cursor-pointer"
          >
            <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-earth-500/30 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-terracotta-200 shrink-0 border border-white/15">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L14.2 8.3L20.5 10.5L14.2 12.7L12 19L9.8 12.7L3.5 10.5L9.8 8.3L12 2Z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-white">Your Recovery Companion</h2>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/20 text-earth-100 tracking-wide uppercase">AI + Voice</span>
                  </div>
                  <p className="text-xs text-earth-200/90 mt-1 leading-snug">
                    Personalized 24/7 AI support, live voice conversations, cravings tools &amp; step guidance.
                  </p>
                </div>
              </div>
              <button
                aria-label="Open Recovery Companion"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('ai-coach', 'push');
                }}
                className="mt-1 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white border border-white/20 group-hover:bg-white group-hover:text-earth-800 transition shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-earth-200">
              <span>“How can I manage evening anxiety today?”</span>
              <span className="text-terracotta-200 font-medium hover:underline">Chat or Voice →</span>
            </div>
          </div>
        </section>

        {/* TodayInYourRecovery */}
        <section className="space-y-3" data-purpose="daily-recovery-actions">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-earth-800">Today in Your Recovery</h2>
            <span className="text-xs text-earth-500 font-medium">3 Pending</span>
          </div>
          <div className="space-y-2.5">
            <article
              onClick={() => setShowDevotionalModal(true)}
              className="bg-white rounded-2xl p-3.5 border border-earth-200/80 shadow-card flex items-center justify-between gap-3 hover:border-earth-300 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-terracotta-50 border border-terracotta-200 flex items-center justify-center text-terracotta-600">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2m-7.07-15.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2M20 12h2m-15.66 5.66-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-earth-900 leading-tight">Daily Devotional</h3>
                  <p className="text-xs text-earth-500 mt-0.5">A new calm reflection for today</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-terracotta-500" />
                <svg className="w-4 h-4 text-earth-400" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </article>

            <article
              onClick={() => navigate('media-library', 'push')}
              className="bg-white rounded-2xl p-3.5 border border-earth-200/80 shadow-card flex items-center justify-between gap-3 hover:border-earth-300 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-earth-100 border border-earth-200 flex items-center justify-center text-earth-700">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-earth-900 leading-tight">12 Steps</h3>
                  <p className="text-xs text-earth-500 mt-0.5">Read, learn, and work Step 4 exercises</p>
                </div>
              </div>
              <svg className="w-4 h-4 text-earth-400" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </article>

            <article
              onClick={() => navigate('meetings-finder', 'push')}
              className="bg-white rounded-2xl p-3.5 border border-earth-200/80 shadow-card flex items-center justify-between gap-3 hover:border-earth-300 transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sand-100 border border-earth-200 flex items-center justify-center text-earth-700">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-earth-900 leading-tight">Meetings Near You</h3>
                  <p className="text-xs text-earth-500 mt-0.5">AA • NA • CA • 7:00 PM West End</p>
                </div>
              </div>
              <svg className="w-4 h-4 text-earth-400" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </article>
          </div>
        </section>

        {/* CalmingQuoteCard */}
        <section className="pt-2" data-purpose="mindful-quote-card">
          <div className="relative overflow-hidden rounded-2xl bg-earth-100/70 border border-earth-200/90 p-5 text-center">
            <div className="text-earth-400 mb-2 flex justify-center">
              <svg className="w-6 h-6 opacity-75" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
            </div>
            <blockquote className="font-serif-title text-base italic text-earth-800 leading-relaxed">
              “One step at a time, one day at a time.”
            </blockquote>
            <p className="text-[11px] uppercase tracking-wider text-earth-500 font-semibold mt-2">
              Dry Ground Daily Anchor
            </p>
          </div>
        </section>
      </div>

      {/* BottomTabBar */}
      <nav
        className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-earth-200 px-4 pt-2 pb-3 z-40 flex items-center justify-around shadow-lg"
        data-purpose="bottom-tab-bar"
      >
        <a
          aria-label="Home"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-1-home', 'none');
          }}
          className="flex flex-col items-center gap-1 py-1 px-3 text-earth-700 font-semibold"
        >
          <div className="w-6 h-6 flex items-center justify-center text-earth-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span className="text-[11px] leading-none">Home</span>
        </a>

        <a
          aria-label="Growth"
          href="#growth"
          onClick={(e) => {
            e.preventDefault();
            navigate('life-goals', 'none');
          }}
          className="flex flex-col items-center gap-1 py-1 px-3 text-earth-500 hover:text-earth-800 transition"
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="text-[11px] leading-none font-medium">Growth</span>
        </a>

        <div className="relative -top-3 flex flex-col items-center">
          <button
            aria-label="Daily Check-in or Log"
            type="button"
            onClick={() => navigate('daily-checkin', 'slide_up')}
            className="w-12 h-12 rounded-full bg-earth-600 text-white flex items-center justify-center shadow-lg shadow-earth-700/30 border-2 border-white hover:bg-earth-700 active:scale-95 transition"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L14 8L20 10L14 12L12 18L10 12L4 10L10 8L12 2Z" />
            </svg>
          </button>
        </div>

        <a
          aria-label="Community"
          href="#community"
          onClick={(e) => {
            e.preventDefault();
            navigate('sponsors-directory', 'none');
          }}
          className="flex flex-col items-center gap-1 py-1 px-3 text-earth-500 hover:text-earth-800 transition"
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span className="text-[11px] leading-none font-medium">Community</span>
        </a>

        <a
          aria-label="More"
          href="#more"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-2-focused', 'none');
          }}
          className="flex flex-col items-center gap-1 py-1 px-3 text-earth-500 hover:text-earth-800 transition"
        >
          <div className="w-6 h-6 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </div>
          <span className="text-[11px] leading-none font-medium">More</span>
        </a>
      </nav>

      {/* Recovery Companion Interactive Drawer */}
      {showCompanionChat && (
        <div
          className="absolute inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowCompanionChat(false)}
        >
          <div
            className="w-full bg-sand-50 rounded-t-3xl p-5 shadow-2xl space-y-3 max-h-[80%] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-earth-200">
              <div>
                <h3 className="text-base font-bold text-earth-900">Recovery Companion</h3>
                <p className="text-[11px] text-earth-500">Grounded support • 24/7 check-in</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompanionChat(false)}
                className="w-8 h-8 rounded-full bg-earth-100 text-earth-800 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5 py-1">
              {companionMessages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'ai'
                      ? 'bg-white border border-earth-200 text-earth-900 mr-6'
                      : 'bg-earth-700 text-white ml-8'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => sendCompanionPrompt('How can I manage evening anxiety today?')}
                className="shrink-0 px-3 py-1.5 rounded-full bg-earth-100 text-earth-800 text-[11px] font-medium"
              >
                Manage evening anxiety
              </button>
              <button
                type="button"
                onClick={() => sendCompanionPrompt('Help me prepare for Step 4')}
                className="shrink-0 px-3 py-1.5 rounded-full bg-earth-100 text-earth-800 text-[11px] font-medium"
              >
                Step 4 prep
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={companionInput}
                onChange={(e) => setCompanionInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendCompanionPrompt()}
                placeholder="Ask for grounding or reflection..."
                className="flex-1 rounded-xl border border-earth-200 bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => sendCompanionPrompt()}
                className="px-4 py-2 rounded-xl bg-earth-700 text-white text-xs font-bold"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Devotional Modal */}
      {showDevotionalModal && (
        <div
          className="absolute inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowDevotionalModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-terracotta-600 bg-terracotta-50 px-2.5 py-0.5 rounded-full">
                Today&apos;s Devotional
              </span>
              <button
                type="button"
                onClick={() => setShowDevotionalModal(false)}
                className="w-8 h-8 rounded-full bg-sand-100 text-earth-700 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <h3 className="font-serif-title text-lg text-earth-900">Steady Roots in Quiet Seasons</h3>
            <p className="text-xs text-earth-700 leading-relaxed">
              Growth rarely happens in loud breakthroughs; it happens when you make your bed, show up to your house chore, listen in a noon meeting, and tell the truth to your sponsor.
            </p>
            <button
              type="button"
              onClick={() => setShowDevotionalModal(false)}
              className="w-full py-2.5 rounded-xl bg-earth-700 text-white text-xs font-bold"
            >
              Carry This Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
