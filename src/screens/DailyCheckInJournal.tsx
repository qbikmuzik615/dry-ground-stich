import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { WEEKLY_REFLECTION_QUESTIONS } from '../data/nashvilleHandbookData';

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
  const {
    navigate,
    checkIn,
    updateCheckIn,
    submitCheckIn,
    weeklyAnswers,
    updateWeeklyAnswer,
    showToast,
  } = useApp();
  const { apiFetch } = useAuth();

  const [mode, setMode] = useState<'daily' | 'weekly'>('daily');
  const [dictating, setDictating] = useState(false);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const wordCount = checkIn.journalText.trim()
    ? checkIn.journalText.trim().split(/\s+/).length
    : 0;
  const charCount = checkIn.journalText.length;
  const activeMood = MOODS[checkIn.moodIndex] ?? MOODS[2];
  const answeredWeeklyCount = Object.values(weeklyAnswers).filter((v) => v.trim().length > 0).length;

  const handleVoiceDictation = () => {
    if (dictating) return;
    setDictating(true);
    showToast('Listening for voice reflection...');
    setTimeout(() => {
      setDictating(false);
      updateCheckIn({
        journalText:
          checkIn.journalText.trim() +
          ' Grateful to close out another day clean with steady support from Creekside.',
      });
      showToast('Voice reflection transcribed');
    }, 900);
  };

  const handleAiReflection = async () => {
    if (loadingInsight) return;
    setLoadingInsight(true);
    try {
      const res = await apiFetch<{ insight: string }>('/api/ai/checkin-insight', {
        method: 'POST',
        body: JSON.stringify({
          moodLabel: activeMood.label,
          urgeLevel: checkIn.urgeLevel,
          journalText: checkIn.journalText,
          weeklyProgressCount: answeredWeeklyCount,
        }),
      });
      updateCheckIn({ aiReflection: res.insight });
      showToast('Personalized AI reflection ready');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to generate AI reflection.');
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleCompleteCheckIn = () => {
    submitCheckIn();
    navigate('approach-1-home', 'push_back');
  };

  return (
    <div className="w-full h-full bg-[#F7F5EE] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="parchment" />

      {/* Top App Header */}
      <header className="sticky top-0 z-30 bg-[#F7F5EE]/95 backdrop-blur-md px-5 pt-1 pb-3 border-b border-[#244238]/5 shrink-0">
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
              Check-In &amp; Journal
            </h1>
            <span className="inline-flex items-center text-[10px] font-semibold uppercase tracking-wider text-[#3D6857] bg-[#F2F7F4] px-2.5 py-0.5 rounded-full border border-[#DCEBE3]/60 mt-0.5">
              Private Resident Record
            </span>
          </div>

          <div className="w-10 h-10 rounded-full bg-white border border-[#E7E5DC] flex items-center justify-center shadow-sm overflow-hidden p-1.5">
            <DryGroundLogo className="w-full h-full rounded-full" />
          </div>
        </div>

        {/* Mode Switch: Daily Check-In vs 16 Weekly Reflection Questions */}
        <div className="grid grid-cols-2 gap-1.5 mt-3 p-1 rounded-2xl bg-[#E9E6DC]">
          <button
            type="button"
            onClick={() => setMode('daily')}
            className={`py-1.5 rounded-xl text-xs font-bold transition ${
              mode === 'daily'
                ? 'bg-white text-[#1B332B] shadow-sm'
                : 'text-[#2D5243]/70 hover:text-[#1B332B]'
            }`}
          >
            Daily Journal
          </button>
          <button
            type="button"
            onClick={() => setMode('weekly')}
            className={`py-1.5 rounded-xl text-xs font-bold transition ${
              mode === 'weekly'
                ? 'bg-white text-[#1B332B] shadow-sm'
                : 'text-[#2D5243]/70 hover:text-[#1B332B]'
            }`}
          >
            16 Weekly Qs ({answeredWeeklyCount}/16)
          </button>
        </div>
      </header>

      {/* Main Content Scroll Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4 pb-24">
        {mode === 'daily' ? (
          <>
            {/* Greeting Banner */}
            <section
              className="bg-gradient-to-r from-[#F2F7F4] via-white to-[#F2F7F4] rounded-2xl p-4 border border-[#DCEBE3] shadow-sm relative overflow-hidden"
              data-purpose="greeting-banner"
            >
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
                <span className="text-[11px] font-medium text-slate-400">Private</span>
              </div>
              <div className="grid grid-cols-4 gap-2 mt-3">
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
                  rows={5}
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
                <span className="text-[#2D5243]">Auto-saved at {checkIn.lastSavedAt}</span>
                <span>
                  {wordCount} words • {charCount} chars
                </span>
              </div>

              {/* Fast AI Check-In Reflection */}
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                <button
                  type="button"
                  disabled={loadingInsight}
                  onClick={handleAiReflection}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F2F7F4] hover:bg-[#E4F0E9] border border-[#B6D1C4] text-[#1B332B] text-xs font-bold flex items-center justify-center gap-1.5 transition disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-[#2D5243]" />
                  <span>
                    {loadingInsight
                      ? 'Generating calm reflection...'
                      : 'Get Instant AI Recovery Reflection'}
                  </span>
                </button>

                {checkIn.aiReflection && (
                  <div className="rounded-2xl bg-[#1B332B] text-emerald-50 p-3.5 text-xs leading-relaxed space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Coach Reflection
                    </p>
                    <p>{checkIn.aiReflection}</p>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          /* 16 Weekly Reflection Questions from Dry Ground Handbook p. 28 */
          <section className="space-y-3">
            <div className="bg-white rounded-2xl p-4 border border-[#EAE7DD] shadow-sm">
              <h2 className="font-newsreader text-lg font-medium text-[#1B332B]">
                Weekly Self-Reflection (Handbook p. 28)
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Answer these 16 weekly accountability questions before Sunday&apos;s house meeting.
                Your personal answers stay private to your resident profile.
              </p>
            </div>

            {WEEKLY_REFLECTION_QUESTIONS.map((q, idx) => (
              <div
                key={q}
                className="bg-white rounded-2xl p-4 border border-[#EAE7DD] shadow-sm space-y-2"
              >
                <label className="block text-xs font-semibold text-[#1B332B] leading-snug">
                  {q}
                </label>
                <input
                  type="text"
                  value={weeklyAnswers[idx] ?? ''}
                  onChange={(e) => updateWeeklyAnswer(idx, e.target.value)}
                  placeholder="Write your honest answer..."
                  className="w-full rounded-xl border border-stone-200 bg-[#FCFBF8] px-3 py-2 text-xs text-slate-800 placeholder-stone-400 focus:outline-none focus:border-[#2D5243]"
                />
              </div>
            ))}
          </section>
        )}

        {/* Submit Section */}
        <section className="pt-2 pb-3" data-purpose="submit-section">
          <button
            type="button"
            onClick={handleCompleteCheckIn}
            className="w-full bg-[#244238] hover:bg-[#1B332B] active:scale-[0.99] text-white font-semibold py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center space-x-2 transition-all duration-150 border border-[#1B332B]"
          >
            <span className="text-base tracking-wide">
              {checkIn.submittedToday ? "Update Today's Check-In" : "Complete Today's Check-In"}
            </span>
          </button>
          <p className="text-center text-[11px] text-[#2D5243]/80 mt-2 font-medium">
            Your check-in counts toward your weekly recovery commitment while keeping journal text
            private.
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
            <span className="text-[10px] font-medium mt-1">Home</span>
          </a>
          <a
            href="#checkin"
            onClick={(e) => e.preventDefault()}
            className="flex flex-col items-center text-[#244238] font-semibold"
          >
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
            <span className="text-[10px] font-medium mt-1">Meetings</span>
          </a>
          <a
            href="#coach"
            onClick={(e) => {
              e.preventDefault();
              navigate('ai-coach', 'none');
            }}
            className="flex flex-col items-center text-slate-400 hover:text-[#244238] transition"
          >
            <span className="text-[10px] font-medium mt-1">AI Coach</span>
          </a>
        </div>
      </nav>
    </div>
  );
};
