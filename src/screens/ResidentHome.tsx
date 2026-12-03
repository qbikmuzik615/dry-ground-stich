import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Headphones,
  MapPin,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import sanctuaryHeroImg from '../assets/images/dry_ground_sanctuary_hero_1796213319001.jpg';
import duskHarborImg from '../assets/images/nashville_harbor_dusk_1796213318633.jpg';
import { useApp } from '../context/AppContext';

export const ResidentHome: React.FC = () => {
  const { navigate, rulesSigned, residents, habits, attendanceLogs, themeMode, showToast } =
    useApp();
  const [showDevotional, setShowDevotional] = useState(false);

  const me = residents.find((r) => r.id === 'res-jordan') ?? residents[0];
  const firstName = me?.name.split(' ')[0] || 'Jordan';
  const completedHabits = habits.filter((h) => h.completed).length;
  const verifiedMeetings = attendanceLogs.filter((a) => a.verified).length;
  const meetingsGoal = me?.meetingsRequired ?? 5;
  const balanceDue = me?.balanceDue ?? 175;

  // Signature Sobriety Progress Ring Geometry (47 of 60 days toward next milestone)
  const cleanDays = 47;
  const nextMilestone = 60;
  const daysRemaining = nextMilestone - cleanDays;
  const ringRadius = 54;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(1, cleanDays / nextMilestone);
  const ringOffset = ringCircumference * (1 - ringProgress);

  const heroPhoto = themeMode === 'modern-dark' ? duskHarborImg : sanctuaryHeroImg;

  const quickActions = [
    {
      id: 'rent',
      title: 'My Rent & Venmo',
      subtitle: balanceDue > 0 ? `$${balanceDue.toFixed(0)} due this week` : 'Account paid current',
      icon: CreditCard,
      accentBg: 'rgba(0, 140, 255, 0.14)',
      accentColor: '#008CFF',
      onClick: () => navigate('reports-finance', 'none'),
    },
    {
      id: 'coach',
      title: 'AI Coach & Voice',
      subtitle: '24/7 private grounding',
      icon: Sparkles,
      accentBg:
        themeMode === 'modern-dark' ? 'rgba(52, 211, 153, 0.16)' : 'rgba(29, 77, 59, 0.12)',
      accentColor: themeMode === 'modern-dark' ? '#34D399' : '#1D4D3B',
      onClick: () => navigate('ai-coach', 'push'),
    },
    {
      id: 'meetings',
      title: 'Meetings & Map',
      subtitle: `${verifiedMeetings} of ${meetingsGoal} verified`,
      icon: MapPin,
      accentBg: 'rgba(199, 99, 72, 0.15)',
      accentColor: 'var(--dg-terracotta)',
      onClick: () => navigate('meetings-finder', 'push'),
    },
    {
      id: 'audio',
      title: 'Recovery Audio',
      subtitle: 'Ambient & guided voice',
      icon: Headphones,
      accentBg: 'rgba(139, 92, 246, 0.15)',
      accentColor: themeMode === 'modern-dark' ? '#A78BFA' : '#6D28D9',
      onClick: () => navigate('media-library', 'push'),
    },
  ];

  const onboardingSteps = [
    {
      id: 'app',
      label: 'Resident application completed',
      statusText: 'Done',
      done: true,
      onClick: undefined,
    },
    {
      id: 'rules',
      label: 'Review & sign House Handbook',
      statusText: rulesSigned ? 'Signed' : 'Sign Now',
      done: rulesSigned,
      onClick: () => navigate('intake-rules', 'push'),
    },
    {
      id: 'rent',
      label: 'Weekly bed rent via Venmo',
      statusText: balanceDue === 0 ? 'Current' : `$${balanceDue} Due`,
      done: balanceDue === 0,
      onClick: () => navigate('reports-finance', 'none'),
    },
    {
      id: 'manager',
      label: 'Weekly check-in with House Manager',
      statusText: 'Fri 7 PM',
      done: false,
      onClick: () => showToast('Scheduled: Friday 7:00 PM with House Manager Marcus'),
    },
  ];

  const completedChecklist = onboardingSteps.filter((s) => s.done).length;

  return (
    <div
      className="w-full h-full overflow-y-auto no-scrollbar px-4 sm:px-6 lg:px-8 py-4 sm:py-6"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6 pb-8">
        {/* ROW 1: SANCTUARY HERO BANNER + SIGNATURE CIRCULAR CLEAN-TIME RING */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Editorial Sanctuary Greeting Banner */}
          <div
            className="md:col-span-7 relative rounded-[26px] overflow-hidden min-h-[206px] sm:min-h-[232px] p-5 sm:p-7 flex flex-col justify-between text-white"
            style={{ boxShadow: 'var(--dg-shadow-elevated)' }}
          >
            <img
              src={heroPhoto}
              alt="Dry Ground Nashville porch sanctuary"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  themeMode === 'modern-dark'
                    ? 'linear-gradient(125deg, rgba(9,14,22,0.88) 0%, rgba(9,14,22,0.58) 55%, rgba(9,14,22,0.34) 100%)'
                    : 'linear-gradient(125deg, rgba(16,42,33,0.86) 0%, rgba(16,42,33,0.52) 55%, rgba(16,42,33,0.22) 100%)',
              }}
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-200/95 truncate">
                {me?.house || 'Creekside'} House · {me?.bedNumber?.split('•')[0]?.trim() || 'Rm 102'}
              </p>
              <button
                type="button"
                onClick={() => navigate('calendar-view', 'push')}
                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/95 hover:text-white bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 cursor-pointer"
              >
                <CalendarDays className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Calendar</span>
                <span className="hidden sm:inline">House Calendar</span>
              </button>
            </div>

            <div className="relative z-10 space-y-3 pt-4">
              <div>
                <h1 className="font-newsreader italic text-3xl sm:text-[36px] font-medium leading-[1.1] tracking-tight text-white">
                  Good morning, {firstName}.
                </h1>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-md leading-relaxed">
                  One steady day at a time in Nashville. Your morning check-in and house rhythm are
                  ready when you are.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('daily-checkin', 'push')}
                  className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-md dg-tactile cursor-pointer whitespace-nowrap"
                  style={
                    themeMode === 'modern-dark'
                      ? { backgroundColor: '#10B981', color: '#041A12' }
                      : { backgroundColor: '#FFFFFF', color: '#0F172A' }
                  }
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Start Daily Check-In</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('goals-habits', 'push')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/22 backdrop-blur-md border border-white/20 text-white text-xs font-semibold dg-tactile cursor-pointer whitespace-nowrap"
                >
                  Habits ({completedHabits}/{habits.length})
                </button>
              </div>
            </div>
          </div>

          {/* Signature Circular SVG Clean-Time Progress Ring Card */}
          <div className="md:col-span-5 rounded-[26px] dg-card p-5 sm:p-6 flex flex-row md:flex-col xl:flex-row items-center justify-between gap-5">
            {/* Tactile Radial Ring */}
            <div
              className={`relative w-[132px] h-[132px] shrink-0 flex items-center justify-center rounded-full ${
                themeMode === 'modern-dark' ? 'hero-glow-ring' : ''
              }`}
            >
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 128 128"
                aria-label={`${cleanDays} days clean, ${Math.round(ringProgress * 100)}% toward ${nextMilestone} day milestone`}
              >
                <circle
                  cx="64"
                  cy="64"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--dg-ring-track)"
                  strokeWidth="9"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={ringRadius}
                  fill="none"
                  stroke="var(--dg-ring-fill)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-newsreader text-[34px] font-semibold leading-none tabular-nums">
                  {cleanDays}
                </span>
                <span
                  className="text-[10px] font-bold uppercase tracking-[0.12em] mt-1"
                  style={{ color: 'var(--dg-text-muted)' }}
                >
                  Days Clean
                </span>
              </div>
            </div>

            {/* Milestone Details & Clean Inline Metrics */}
            <div className="flex-1 min-w-0 space-y-3 text-left md:text-center xl:text-left">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--dg-terracotta)' }}
                >
                  Next Oak Milestone
                </p>
                <h2 className="font-newsreader text-xl font-semibold leading-snug mt-0.5">
                  {daysRemaining} days to 60 Days
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  Clean since {me?.cleanDate || '2026-10-16'} · {me?.fellowship || 'NA'}
                </p>
              </div>

              <div
                className="pt-3 border-t grid grid-cols-2 gap-3"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--dg-text-muted)' }}
                  >
                    Meetings
                  </p>
                  <p className="text-base font-bold tabular-nums mt-0.5">
                    {verifiedMeetings}/{meetingsGoal}
                  </p>
                </div>
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: 'var(--dg-text-muted)' }}
                  >
                    Daily Habits
                  </p>
                  <p className="text-base font-bold tabular-nums mt-0.5">
                    {completedHabits}/{habits.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ROW 2: TACTILE 2x2 (MOBILE) / 4-COL (TABLET & DESKTOP) QUICK ACTION GRID */}
        <section aria-label="Quick Recovery Actions" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={action.onClick}
                className="text-left rounded-[24px] dg-card p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[136px] sm:min-h-[146px] dg-tactile cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: action.accentBg,
                      color: action.accentColor,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <ChevronRight
                    className="w-4 h-4 mt-1 opacity-35 group-hover:opacity-80 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
                <div>
                  <h3 className="text-sm sm:text-[15px] font-bold leading-snug">
                    {action.title}
                  </h3>
                  <p
                    className="text-xs mt-0.5 truncate font-medium"
                    style={{
                      color:
                        action.id === 'rent' && balanceDue > 0
                          ? '#008CFF'
                          : 'var(--dg-text-muted)',
                    }}
                  >
                    {action.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* ROW 3: EDITORIAL DEVOTIONAL + HOUSE MOVE-IN CHECKLIST (2-COL ON TABLET & DESKTOP) */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {/* Morning Reflection Editorial Card */}
          <div className="md:col-span-5 rounded-[26px] dg-card p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(199, 99, 72, 0.14)',
                    color: 'var(--dg-terracotta)',
                  }}
                >
                  <Sun className="w-4 h-4" />
                </div>
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: 'var(--dg-terracotta)' }}
                  >
                    Morning Reflection
                  </p>
                  <h2 className="font-newsreader text-lg font-semibold leading-tight">
                    Courage to Change
                  </h2>
                </div>
              </div>

              <blockquote className="font-newsreader italic text-lg sm:text-[19px] leading-relaxed">
                &ldquo;Recovery asks only for today — steady footing, honest morning duty, and the
                courage to call a brother before the storm.&rdquo;
              </blockquote>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDevotional(true)}
                className="min-h-[44px] flex-1 px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 dg-tactile cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read Reflection</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('media-library', 'push')}
                className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 dg-tactile cursor-pointer"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Listen</span>
              </button>
            </div>
          </div>

          {/* House & Move-In Checklist (Interactive Touch List Rows) */}
          <div className="md:col-span-7 rounded-[26px] dg-card p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-newsreader text-xl font-semibold leading-tight">
                    House Rhythm &amp; Intake
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                    Stay current with Creekside House standards
                  </p>
                </div>
                <span
                  className="text-xs font-bold tabular-nums"
                  style={{ color: 'var(--dg-text-muted)' }}
                >
                  {completedChecklist}/{onboardingSteps.length} complete
                </span>
              </div>

              <div
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--dg-surface-muted)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.round((completedChecklist / onboardingSteps.length) * 100)}%`,
                    backgroundColor: 'var(--dg-ring-fill)',
                  }}
                />
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--dg-border)' }}>
              {onboardingSteps.map((step) => {
                const Inner = (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border"
                        style={
                          step.done
                            ? {
                                backgroundColor: 'var(--dg-accent)',
                                borderColor: 'var(--dg-accent)',
                                color: 'var(--dg-accent-fg)',
                              }
                            : { borderColor: 'var(--dg-border)' }
                        }
                      >
                        {step.done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-xs sm:text-[13px] truncate ${
                          step.done ? 'line-through opacity-60' : 'font-semibold'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 shrink-0 text-xs font-bold">
                      <span
                        style={{
                          color: step.done
                            ? 'var(--dg-ring-fill)'
                            : step.id === 'rent'
                              ? '#008CFF'
                              : 'var(--dg-terracotta)',
                        }}
                      >
                        {step.statusText}
                      </span>
                      {step.onClick && <ChevronRight className="w-4 h-4 opacity-45" />}
                    </span>
                  </>
                );

                return step.onClick ? (
                  <button
                    key={step.id}
                    type="button"
                    onClick={step.onClick}
                    className="w-full min-h-[52px] py-2.5 flex items-center justify-between gap-3 text-left transition hover:opacity-85 cursor-pointer"
                    style={{ borderColor: 'var(--dg-border)' }}
                  >
                    {Inner}
                  </button>
                ) : (
                  <div
                    key={step.id}
                    className="w-full min-h-[52px] py-2.5 flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--dg-border)' }}
                  >
                    {Inner}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Daily Devotional Modal / Bottom Sheet on Mobile */}
      {showDevotional && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setShowDevotional(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-6 pb-8 sm:pb-6 shadow-2xl space-y-4 screen-enter-slide_up"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-10 h-1.5 rounded-full mx-auto opacity-25" style={{ backgroundColor: 'var(--dg-text)' }} />
            <div className="flex items-center justify-between">
              <span
                className="text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: 'var(--dg-terracotta)' }}
              >
                Morning Reflection
              </span>
              <button
                type="button"
                aria-label="Close reflection"
                onClick={() => setShowDevotional(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-2xl font-semibold font-newsreader italic">
              &ldquo;Courage to Change&rdquo;
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--dg-text-muted)' }}>
              Recovery asks only for today. We do not need to solve next year&apos;s challenges
              before breakfast — only to stay honest, complete our morning duty, and reach out to a
              sponsor or housemate if our footing feels uncertain.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDevotional(false);
                  navigate('media-library', 'push');
                }}
                className="flex-1 min-h-[46px] rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Listen in Recovery Audio
              </button>
              <button
                type="button"
                onClick={() => setShowDevotional(false)}
                className="min-h-[46px] px-5 rounded-xl border text-xs font-semibold cursor-pointer"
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
