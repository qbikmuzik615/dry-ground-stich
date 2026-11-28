import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

const MOODS = [
  { emoji: '😔', label: 'Struggling', badge: 'Heavy Heart — Remember you are never alone here.' },
  { emoji: '😐', label: 'Uneasy', badge: 'Restless — Consider calling Dave K. or Marcus before 9 PM.' },
  { emoji: '🌿', label: 'Grounded', badge: "Calm & Grounded — Finding peace in today's quiet routine." },
  { emoji: '😊', label: 'Grateful', badge: 'Thankful — Gratitude anchors steady recovery.' },
  { emoji: '💪', label: 'Strong', badge: 'High Hope — Carrying solid momentum into tomorrow.' },
];

const URGES = ['None', 'Mild', 'Moderate', 'Strong'] as const;

const PROMPTS = [
  { label: '✨ Grateful for fellowship', snippet: ' Grateful for the fellowship and brothers around the table.' },
  { label: '☕ Clear-headed morning', snippet: ' Woke up clear-headed and peaceful today.' },
  { label: '🌱 Peaceful dinner', snippet: ' Shared a calm dinner at Creekside House.' },
];

export const DailyCheckInJournal: React.FC = () => {
  const { navigate, checkIn, updateCheckIn, submitCheckIn, showToast } = useApp();
  const [dictating, setDictating] = useState(false);

  const wordCount = checkIn.journalText.trim()
    ? checkIn.journalText.trim().split(/\s+/).length
    : 0;
  const charCount = checkIn.journalText.length;
  const activeMood = MOODS[checkIn.moodIndex] ?? MOODS[2];

  const handleVoiceDictation = () => {
    if (dictating) return;
    setDictating(true);
    showToast('Listening for voice reflection...');
    setTimeout(() => {
      setDictating(false);
      updateCheckIn({
        journalText:
          checkIn.journalText.trim() +
          ' Grateful to close out day 24 clean with steady support from Creekside.',
      });
      showToast('Voice reflection transcribed');
    }, 1100);
  };

  const handleCompleteCheckIn = () => {
    submitCheckIn();
    navigate('approach-1-home', 'push_back');
  };

  return (
    <div className="w-full h-full bg-[#F7F5EE] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="parchment" />

      {/* Top App Header */}
      <header className="sticky top-0 z-30 bg-[#F7F5EE]/90 backdrop-blur-md px-5 pt-1 pb-3 border-b border-[#244238]/5 shrink-0">
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate('approach-1-home', 'push_back')}
            className="w-10 h-10 rounded-full bg-white border border-[#E7E5DC] flex items-center justify-center text-[#244238] shadow-sm active:scale-95 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M15.75 19.5L8.25 12l7.5-7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="text-center">
            <h1 className="font-newsreader text-xl font-medium tracking-tight text-[#1B332B] leading-tight">
              Daily Check-In
            </h1>
            <span className="inline-flex items-center text-[11px] font-semibold uppercase tracking-wider text-[#3D6857] bg-[#F2F7F4] px-2.5 py-0.5 rounded-full border border-[#DCEBE3]/60 mt-0.5">
              Friday, Oct 24 • Evening
            </span>
          </div>

          <div className="w-10 h-10 rounded-full bg-white border border-[#E7E5DC] flex items-center justify-center shadow-sm overflow-hidden p-1.5">
            <DryGroundLogo className="w-full h-full rounded-full" />
          </div>
        </div>
      </header>

      {/* Main Content Scroll Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4 pb-24">
        {/* Greeting Banner */}
        <section
          className="bg-gradient-to-r from-[#F2F7F4] via-white to-[#F2F7F4] rounded-2xl p-4 border border-[#DCEBE3] shadow-sm relative overflow-hidden"
          data-purpose="greeting-banner"
        >
          <div className="absolute -right-4 -bottom-6 w-24 h-24 opacity-10 pointer-events-none">
            <svg fill="#244238" viewBox="0 0 100 100">
              <path d="M50 0 C60 30, 70 40, 100 50 C70 60, 60 70, 50 100 C40 70, 30 60, 0 50 C30 40, 40 30, 50 0 Z" />
            </svg>
          </div>
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#528370] animate-pulse" />
                <p className="text-xs uppercase tracking-widest font-semibold text-[#3D6857]">
                  Evening Reflection
                </p>
              </div>
              <h2 className="font-newsreader text-2xl text-[#1B332B] mt-1 font-normal leading-snug">
                Good evening, Jordan.
              </h2>
              <p className="text-xs text-[#2D5243]/80 mt-1">
                Take a steady breath. Reflect on today&apos;s path and progress.
              </p>
            </div>
            <span aria-label="Crescent Moon" className="text-2xl" role="img">
              🌙
            </span>
          </div>
        </section>

        {/* Circular Recovery Milestone Ring Card */}
        <section
          className="bg-white rounded-3xl p-5 border border-[#EAE7DD] shadow-card text-center relative overflow-hidden"
          data-purpose="milestone-progress"
        >
          <div className="flex items-center justify-center space-x-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#F2F7F4] text-[#244238] border border-[#B6D1C4]/60">
              <svg className="w-3.5 h-3.5 text-[#3D6857]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              Phase 1 • Creekside House
            </span>
          </div>

          <div className="relative w-44 h-44 mx-auto my-2 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 160 160">
              <circle
                className="transition-all"
                cx="80"
                cy="80"
                fill="transparent"
                r="68"
                stroke="#E8EFEB"
                strokeWidth="12"
              />
              <circle
                className="transition-all duration-1000 ease-out"
                cx="80"
                cy="80"
                fill="transparent"
                r="68"
                stroke="#2D5243"
                strokeDasharray="427.2"
                strokeDashoffset="85.4"
                strokeLinecap="round"
                strokeWidth="12"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-newsreader text-5xl font-semibold tracking-tight text-[#1B332B] leading-none">
                24
              </span>
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#3D6857] mt-1">
                Days Sober
              </span>
              <span className="text-[10px] text-[#3D6857]/70 mt-0.5">One day at a time</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-[#244238]">
            <div className="w-6 h-6 rounded-full bg-[#D47E5B]/15 flex items-center justify-center text-[#D47E5B]">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div>
              <span className="font-medium text-slate-700">Next Milestone:</span>{' '}
              <span className="font-semibold text-[#1B332B]">30-Day Oak Keytag</span>
              <span className="text-[#3D6857] font-medium"> (6 days to go)</span>
            </div>
          </div>
        </section>

        {/* Daily Quick Stats */}
        <section className="grid grid-cols-2 gap-3" data-purpose="quick-stats-row">
          <div className="bg-white p-3.5 rounded-2xl border border-[#EAE7DD] shadow-card flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#3D6857]">
                Meetings
              </span>
              <span className="w-6 h-6 rounded-full bg-[#F2F7F4] flex items-center justify-center text-[#2D5243]">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
                  <path
                    d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1B332B]">1 Logged Today</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">AA Midtown (Noon Group)</p>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-2xl border border-[#EAE7DD] shadow-card flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-[#3D6857]">
                Active Step
              </span>
              <span className="w-6 h-6 rounded-full bg-[#EFECE2] flex items-center justify-center text-[#D47E5B]">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path
                    d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1B332B]">Step 4</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">Moral Inventory w/ Dan M.</p>
            </div>
          </div>
        </section>

        {/* Interactive Mood Selector */}
        <section
          className="bg-white rounded-3xl p-5 border border-[#EAE7DD] shadow-card"
          data-purpose="mood-tracker"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-newsreader text-lg font-medium text-[#1B332B]">
                How are you feeling this evening?
              </h3>
              <p className="text-xs text-slate-500">Honest awareness is the anchor of recovery.</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#F2F7F4] text-[#2D5243]">
              Check-in
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 my-4">
            {MOODS.map((m, idx) => {
              const selected = checkIn.moodIndex === idx;
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => updateCheckIn({ moodIndex: idx, moodIntensity: idx + 1 })}
                  className={`group flex flex-col items-center p-2 rounded-2xl text-center transition-all ${
                    selected
                      ? 'bg-[#F2F7F4]/80 border-2 border-[#3D6857] ring-2 ring-[#DCEBE3] shadow-sm'
                      : 'border border-slate-100 hover:border-[#B6D1C4]'
                  }`}
                >
                  <span
                    className={`text-2xl transition ${
                      selected ? 'scale-110' : 'group-hover:scale-110'
                    }`}
                  >
                    {m.emoji}
                  </span>
                  <span
                    className={`text-[10px] mt-1 leading-tight ${
                      selected ? 'font-bold text-[#1B332B]' : 'font-semibold text-slate-600'
                    }`}
                  >
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 px-1">
            <input
              aria-label="Mood intensity selector"
              className="checkin-range"
              max={5}
              min={1}
              type="range"
              value={checkIn.moodIntensity}
              onChange={(e) => {
                const val = Number(e.target.value);
                updateCheckIn({ moodIntensity: val, moodIndex: val - 1 });
              }}
            />
            <div className="flex justify-between text-[10px] font-semibold uppercase text-[#3D6857]/70 tracking-wider mt-2">
              <span>Heavy Heart</span>
              <span>Steady</span>
              <span>High Hope</span>
            </div>
          </div>

          <div className="mt-3 bg-[#F6F8F6] p-2.5 rounded-xl border border-[#DCEBE3]/80 flex items-center gap-2">
            <span className="text-sm">🍃</span>
            <p className="text-xs text-[#244238] font-medium">
              <strong className="font-semibold text-[#1B332B]">{activeMood.label}</strong> —{' '}
              {activeMood.badge.split('—')[1] ?? activeMood.badge}
            </p>
          </div>
        </section>

        {/* Urges & Triggers Check */}
        <section
          className="bg-white rounded-3xl p-5 border border-[#EAE7DD] shadow-card"
          data-purpose="cravings-trigger-check"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D47E5B]" />
              <h3 className="font-newsreader text-lg font-medium text-[#1B332B]">
                Urges or triggers today?
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-400">Confidential</span>
          </div>
          <p className="text-xs text-slate-500 mb-3.5">
            Identifying feelings without shame helps house staff keep you safe.
          </p>

          <div className="grid grid-cols-4 gap-2">
            {URGES.map((u) => {
              const selected = checkIn.urgeLevel === u;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => updateCheckIn({ urgeLevel: u })}
                  className={`py-2.5 px-3 rounded-xl text-xs text-center transition ${
                    selected
                      ? 'border-2 border-[#2D5243] bg-[#244238] text-white font-semibold shadow-sm'
                      : u === 'Strong'
                        ? 'border border-amber-200 bg-amber-50/40 hover:bg-amber-100/50 text-amber-800 font-medium'
                        : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium'
                  }`}
                >
                  {u}
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-600">
            <svg
              className="w-4 h-4 text-[#3D6857] mt-0.5 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="leading-relaxed">
              Reaching out to House Manager <span className="font-semibold text-[#244238]">Marcus T.</span>{' '}
              or your peer mentor is always available with zero penalty.
            </p>
          </div>
        </section>

        {/* Evening Journal & Gratitude */}
        <section
          className="bg-white rounded-3xl p-5 border border-[#EAE7DD] shadow-card"
          data-purpose="evening-journal"
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <h3 className="font-newsreader text-lg font-medium text-[#1B332B]">
                Evening Journal &amp; Gratitude
              </h3>
              <p className="text-xs text-slate-500">
                What went well today? What can you surrender to tomorrow?
              </p>
            </div>
            <button
              type="button"
              aria-label="Start voice dictation"
              onClick={handleVoiceDictation}
              className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-sm transition active:scale-95 ${
                dictating
                  ? 'bg-[#D47E5B] border-[#D47E5B] text-white animate-pulse'
                  : 'bg-[#F2F7F4] hover:bg-[#DCEBE3] border-[#B6D1C4] text-[#2D5243]'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="mt-3 relative">
            <textarea
              id="journal-entry"
              rows={6}
              value={checkIn.journalText}
              onChange={(e) => updateCheckIn({ journalText: e.target.value })}
              placeholder={`• Today I was grateful for...\n• One small victory was...\n• What I am surrendering tonight...`}
              className="w-full rounded-2xl border border-slate-200 bg-[#FCFBF8] p-3.5 text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#3D6857] focus:ring-1 focus:ring-[#3D6857] transition resize-none leading-relaxed"
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {PROMPTS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => updateCheckIn({ journalText: checkIn.journalText + p.snippet })}
                  className="inline-flex items-center text-[11px] font-medium bg-[#F1EFE8] hover:bg-[#E7E3D7] text-[#244238] px-2.5 py-1 rounded-lg transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400 font-medium pt-2 border-t border-slate-100">
            <span className="inline-flex items-center text-[#2D5243]">
              <svg className="w-3 h-3 mr-1 text-[#3D6857]" fill="currentColor" viewBox="0 0 20 20">
                <path
                  clipRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  fillRule="evenodd"
                />
              </svg>
              Auto-saved at {checkIn.lastSavedAt}
            </span>
            <span>
              {wordCount} words • {charCount} chars
            </span>
          </div>
        </section>

        {/* Submit Section */}
        <section className="pt-2 pb-3" data-purpose="submit-section">
          <button
            type="button"
            onClick={handleCompleteCheckIn}
            className="w-full bg-[#244238] hover:bg-[#1B332B] active:scale-[0.99] text-white font-semibold py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center space-x-2 transition-all duration-150 border border-[#1B332B]"
          >
            <span className="text-base tracking-wide">
              {checkIn.submittedToday ? 'Update Today\'s Check-In' : "Complete Today's Check-In"}
            </span>
            <svg className="w-5 h-5 ml-1 text-[#B6D1C4]" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path d="M4.5 12.75l6 6 9-13.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p className="text-center text-[11px] text-[#2D5243]/80 mt-2 font-medium">
            🌱 Your check-in counts directly toward your weekly recovery commitment.
          </p>
        </section>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="absolute bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E5DC] px-6 py-2 pb-4 shadow-lg">
        <div className="flex items-center justify-between">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigate('approach-1-home', 'none');
            }}
            className="flex flex-col items-center text-slate-400 hover:text-[#244238] transition"
          >
            <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.8" viewBox="0 0 24 24">
              <path
                d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] font-medium mt-1">Home</span>
          </a>

          <a
            href="#checkin"
            onClick={(e) => e.preventDefault()}
            className="flex flex-col items-center text-[#244238] font-semibold relative"
          >
            <span className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-[#2D5243]" />
            <svg className="w-5 h-5 stroke-current text-[#244238]" fill="none" strokeWidth="2.2" viewBox="0 0 24 24">
              <path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] mt-1 text-[#244238]">Check-In</span>
          </a>

          <a
            href="#meetings"
            onClick={(e) => {
              e.preventDefault();
              navigate('meetings-finder', 'none');
            }}
            className="flex flex-col items-center text-slate-400 hover:text-[#244238] transition"
          >
            <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.8" viewBox="0 0 24 24">
              <path d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
              <path
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] font-medium mt-1">Meetings</span>
          </a>

          <a
            href="#resources"
            onClick={(e) => {
              e.preventDefault();
              navigate('media-library', 'none');
            }}
            className="flex flex-col items-center text-slate-400 hover:text-[#244238] transition"
          >
            <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.8" viewBox="0 0 24 24">
              <path
                d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] font-medium mt-1">Resources</span>
          </a>

          <a
            href="#profile"
            onClick={(e) => {
              e.preventDefault();
              navigate('approach-2-focused', 'none');
            }}
            className="flex flex-col items-center text-slate-400 hover:text-[#244238] transition"
          >
            <svg className="w-5 h-5 stroke-current" fill="none" strokeWidth="1.8" viewBox="0 0 24 24">
              <path
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[10px] font-medium mt-1">Profile</span>
          </a>
        </div>
      </nav>
    </div>
  );
};
