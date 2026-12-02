import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Headphones,
  MapPin,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ResidentHome: React.FC = () => {
  const { navigate, rulesSigned, residents, habits, attendanceLogs, showToast } = useApp();
  const [showDevotional, setShowDevotional] = useState(false);

  const me = residents.find((r) => r.id === 'res-jordan') ?? residents[0];
  const completedHabits = habits.filter((h) => h.completed).length;
  const verifiedMeetings = attendanceLogs.filter((a) => a.verified).length;
  const balanceDue = me?.balanceDue ?? 175;

  return (
    <div
      className="w-full h-full overflow-y-auto no-scrollbar p-5 sm:p-6"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      <div className="max-w-5xl mx-auto space-y-6 pb-6">
        {/* Hero Greeting & Sobriety Snapshot */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            className="lg:col-span-7 rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="space-y-1.5">
              <p
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--dg-text-muted)' }}
              >
                {me?.house || 'Creekside'} House • {me?.bedNumber || 'Rm 102 • Bed A'}
              </p>
              <h1 className="font-newsreader text-2xl sm:text-3xl font-semibold tracking-tight">
                Good morning, {me?.name.split(' ')[0] || 'Jordan'}
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--dg-text-muted)' }}>
                One day at a time in Nashville. Stay grounded with your daily check-in, meetings,
                and house responsibilities.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Clean Streak
                </p>
                <p className="font-newsreader text-2xl font-semibold tabular-nums mt-0.5">
                  47 <span className="text-xs font-sans font-semibold">days</span>
                </p>
              </div>
              <div
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Meetings
                </p>
                <p className="font-newsreader text-2xl font-semibold tabular-nums mt-0.5">
                  {verifiedMeetings}/{me?.meetingsRequired ?? 5}
                </p>
              </div>
              <div
                className="rounded-xl p-3 border"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <p className="text-[10px] font-bold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Daily Habits
                </p>
                <p className="font-newsreader text-2xl font-semibold tabular-nums mt-0.5">
                  {completedHabits}/{habits.length}
                </p>
              </div>
            </div>
          </div>

          {/* Rent & Venmo Quick Card + AI Coach Card */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <button
              type="button"
              onClick={() => navigate('reports-finance', 'none')}
              className="text-left rounded-2xl border p-5 flex items-center justify-between gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#008CFF]">
                  <CreditCard className="w-4 h-4" />
                  <span>My Rent &amp; Venmo</span>
                </span>
                <p className="font-newsreader text-2xl font-semibold tabular-nums">
                  {balanceDue > 0 ? `$${balanceDue.toFixed(2)} Due` : 'Paid Current'}
                </p>
                <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                  Weekly rate ${me?.weeklyRate ?? 175} • Pay via Venmo or view receipts
                </p>
              </div>
              <ArrowRight className="w-5 h-5 opacity-60 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => navigate('ai-coach', 'push')}
              className="text-left rounded-2xl p-5 flex items-center justify-between gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-90">
                  <Sparkles className="w-4 h-4" />
                  <span>24/7 Private Recovery Coach</span>
                </span>
                <p className="text-sm font-bold">Need grounding, craving support, or Live Voice?</p>
                <p className="text-xs opacity-80">Strictly confidential — never shared with staff.</p>
              </div>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </section>

        {/* Today's Actions Grid */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--dg-text-muted)' }}>
            Today in Your Recovery
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => navigate('daily-checkin', 'push')}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Daily Check-In &amp; Journal</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  Log mood, urge level &amp; 16 weekly reflection questions.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('calendar-view', 'push')}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">House Calendar &amp; RSVPs</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  House meetings, Big Book study &amp; clean-time milestones.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('meetings-finder', 'push')}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Meetings &amp; Nashville Map</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  Nearby AA/NA/CA groups &amp; verified chair attendance log.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('media-library', 'push')}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Recovery Audio &amp; Guided Voice</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  Ambient meditations, speaker sessions &amp; sleep timer.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('intake-rules', 'push')}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">House Handbook &amp; Rules</h3>
                <p className="text-xs mt-0.5 font-semibold">
                  {rulesSigned ? (
                    <span className="text-emerald-600 dark:text-emerald-400">Signed &amp; Approved</span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400">Signature Required</span>
                  )}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setShowDevotional(true)}
              className="text-left rounded-2xl border p-4 flex items-start gap-3 transition hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-700 dark:text-orange-300 flex items-center justify-center shrink-0">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Daily Devotional</h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  Today&apos;s reflection: &ldquo;Courage to Change&rdquo;
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Intake Onboarding Checklist */}
        <section
          className="rounded-2xl border p-5 space-y-3"
          style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Intake &amp; Move-In Checklist</h2>
            <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--dg-text-muted)' }}>
              {rulesSigned ? '4 of 5 complete' : '3 of 5 complete'}
            </span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: rulesSigned ? '80%' : '60%',
                backgroundColor: 'var(--dg-accent)',
              }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
            <div className="flex items-center justify-between rounded-xl px-3 py-2" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
              <span className="line-through opacity-65">Resident application completed</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Done</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('intake-rules', 'push')}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-left cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface-muted)' }}
            >
              <span className={rulesSigned ? 'line-through opacity-65' : 'font-semibold'}>
                Review &amp; sign House Handbook
              </span>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {rulesSigned ? 'Signed' : 'Sign Now →'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('reports-finance', 'none')}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-left cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface-muted)' }}
            >
              <span className={balanceDue === 0 ? 'line-through opacity-65' : 'font-semibold'}>
                Weekly bed rent via Venmo
              </span>
              <span className="font-bold text-[#008CFF]">
                {balanceDue === 0 ? 'Current' : `$${balanceDue} Due →`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => showToast('Scheduled: Friday 7:00 PM with House Manager Marcus')}
              className="flex items-center justify-between rounded-xl px-3 py-2 text-left cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface-muted)' }}
            >
              <span>Weekly check-in with House Manager</span>
              <span className="font-semibold opacity-75">Fri 7 PM</span>
            </button>
          </div>
        </section>
      </div>

      {/* Daily Devotional Modal */}
      {showDevotional && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowDevotional(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-3"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Morning Reflection
              </span>
              <button
                type="button"
                onClick={() => setShowDevotional(false)}
                className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-xl font-bold font-newsreader">&ldquo;Courage to Change&rdquo;</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--dg-text-muted)' }}>
              Recovery asks only for today. We do not need to solve next year&apos;s challenges
              before breakfast — only to stay honest, complete our morning duty, and reach out if
              our footing feels uncertain.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowDevotional(false);
                  navigate('media-library', 'push');
                }}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Listen in Recovery Audio
              </button>
              <button
                type="button"
                onClick={() => setShowDevotional(false)}
                className="px-4 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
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
