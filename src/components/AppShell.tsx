import React from 'react';
import { ArrowLeft, Compass, Home, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SCREENS_META } from '../data/mockData';
import { Approach1ModernHome } from '../screens/Approach1ModernHome';
import { Approach2FocusedHome } from '../screens/Approach2FocusedHome';
import { Approach3WellnessHome } from '../screens/Approach3WellnessHome';
import { CommunityChores } from '../screens/CommunityChores';
import { DailyCheckInJournal } from '../screens/DailyCheckInJournal';
import { GoalsDailyHabits } from '../screens/GoalsDailyHabits';
import { IntakeSignRules } from '../screens/IntakeSignRules';
import { LifeGoals } from '../screens/LifeGoals';
import { MediaLibrary } from '../screens/MediaLibrary';
import { MeetingsFinder } from '../screens/MeetingsFinder';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ResidentHome } from '../screens/ResidentHome';
import { SponsorPeerMessaging } from '../screens/SponsorPeerMessaging';
import { SponsorsDirectory } from '../screens/SponsorsDirectory';
import { ScreenId, ScreenMeta } from '../types';
import { DryGroundLogo } from './ScreenChrome';

const CATEGORIES: ScreenMeta['category'][] = [
  'Home Dashboards',
  'Daily Recovery',
  'House & Intake',
  'Community & Support',
];

function renderScreen(screen: ScreenId): React.ReactNode {
  switch (screen) {
    case 'approach-1-home':
      return <Approach1ModernHome />;
    case 'resident-home':
      return <ResidentHome />;
    case 'approach-2-focused':
      return <Approach2FocusedHome />;
    case 'approach-3-wellness':
      return <Approach3WellnessHome />;
    case 'daily-checkin':
      return <DailyCheckInJournal />;
    case 'goals-habits':
      return <GoalsDailyHabits />;
    case 'life-goals':
      return <LifeGoals />;
    case 'intake-rules':
      return <IntakeSignRules />;
    case 'community-chores':
      return <CommunityChores />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'meetings-finder':
      return <MeetingsFinder />;
    case 'media-library':
      return <MediaLibrary />;
    case 'messaging':
      return <SponsorPeerMessaging />;
    case 'sponsors-directory':
      return <SponsorsDirectory />;
    default:
      return <Approach1ModernHome />;
  }
}

export const AppShell: React.FC = () => {
  const {
    currentScreen,
    transition,
    history,
    navigate,
    goBack,
    resetNavigation,
    toastMessage,
    rulesSigned,
    habits,
    notifications,
  } = useApp();

  const currentMeta =
    SCREENS_META.find((item) => item.id === currentScreen) ?? SCREENS_META[0];
  const completedHabits = habits.filter((h) => h.completed).length;
  const unreadAlerts = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-dvh w-full bg-[#EFECE6] text-slate-900 flex items-center justify-center lg:px-8 lg:py-5">
      <div className="w-full max-w-[1160px] flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-7">
        {/* Desktop Screen Directory & Quick Switcher */}
        <aside className="hidden lg:flex w-[340px] shrink-0 flex-col justify-between bg-white/90 backdrop-blur-md rounded-3xl border border-stone-200/80 shadow-sm p-5 max-h-[860px]">
          <div className="flex flex-col min-h-0">
            <div className="flex items-center gap-3 pb-4 border-b border-stone-200/70">
              <div className="w-11 h-11 rounded-xl border border-stone-200 bg-white p-0.5 shadow-sm overflow-hidden shrink-0">
                <DryGroundLogo className="w-full h-full rounded-lg" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold text-slate-900 tracking-tight truncate">
                  Dry Ground Recovery
                </h1>
                <p className="text-[11px] font-medium text-stone-500 truncate">
                  Jordan Davis • Creekside House • Day 42
                </p>
              </div>
            </div>

            {/* Quick Navigation Actions */}
            <div className="flex items-center gap-2 py-3 border-b border-stone-200/70">
              <button
                type="button"
                onClick={() => goBack('approach-1-home')}
                disabled={history.length <= 1}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-stone-200 bg-stone-50 text-slate-700 hover:bg-stone-100 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={resetNavigation}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-brand-900 text-white hover:bg-brand-800 transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                Modern Home
              </button>
            </div>

            {/* Grouped Screens List */}
            <nav
              aria-label="Screen Directory"
              className="mt-3 flex-1 overflow-y-auto no-scrollbar space-y-4 pr-1"
            >
              {CATEGORIES.map((category) => {
                const items = SCREENS_META.filter((s) => s.category === category);
                return (
                  <div key={category}>
                    <div className="flex items-center gap-1.5 px-2 mb-1.5">
                      <Compass className="w-3 h-3 text-stone-400" />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                        {category}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {items.map((screen) => {
                        const isActive = screen.id === currentScreen;
                        return (
                          <button
                            key={screen.id}
                            type="button"
                            onClick={() => navigate(screen.id, 'none')}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                              isActive
                                ? 'bg-brand-900 text-white shadow-sm'
                                : 'text-slate-700 hover:bg-stone-100'
                            }`}
                          >
                            <span className="truncate">{screen.shortTitle}</span>
                            {screen.id === 'notifications' && unreadAlerts > 0 && (
                              <span
                                className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isActive
                                    ? 'bg-white/20 text-white'
                                    : 'bg-terracotta-500/15 text-terracotta-600'
                                }`}
                              >
                                {unreadAlerts}
                              </span>
                            )}
                            {screen.id === 'intake-rules' && (
                              <span
                                className={`ml-2 text-[10px] font-semibold ${
                                  isActive
                                    ? 'text-emerald-200'
                                    : rulesSigned
                                      ? 'text-emerald-600'
                                      : 'text-amber-600'
                                }`}
                              >
                                {rulesSigned ? 'Signed' : 'Pending'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Resident Progress Summary */}
          <div className="pt-3 mt-3 border-t border-stone-200/70 flex items-center justify-between text-[11px] text-stone-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              {completedHabits}/{habits.length} daily habits done
            </span>
            <span className="font-semibold text-stone-500 truncate max-w-[140px]">
              {currentMeta.shortTitle}
            </span>
          </div>
        </aside>

        {/* Mobile Device Frame (full-screen on mobile, phone bezel on desktop) */}
        <div className="w-full max-w-[430px] lg:w-[412px] h-dvh lg:h-[860px] lg:max-h-[calc(100dvh-2.5rem)] relative overflow-hidden lg:rounded-[42px] lg:border-[8px] lg:border-slate-900 lg:shadow-[0_24px_64px_-12px_rgba(15,23,42,0.35)] bg-slate-950 shrink-0">
          <div
            key={currentScreen}
            className={`w-full h-full screen-enter-${transition}`}
          >
            {renderScreen(currentScreen)}
          </div>

          {/* In-app Toast Notification */}
          {toastMessage && (
            <div className="pointer-events-none absolute top-14 inset-x-4 z-50 flex justify-center">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-900/95 text-white text-xs font-semibold shadow-lg border border-white/10 backdrop-blur-md text-center max-w-[340px]">
                {toastMessage}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
