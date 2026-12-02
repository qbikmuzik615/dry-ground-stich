import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Home,
  Leaf,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SCREENS_META } from '../data/mockData';
import { AdminDashboard } from '../screens/AdminDashboard';
import { AiRecoveryCoach } from '../screens/AiRecoveryCoach';
import { Approach1ModernHome } from '../screens/Approach1ModernHome';
import { Approach2FocusedHome } from '../screens/Approach2FocusedHome';
import { Approach3WellnessHome } from '../screens/Approach3WellnessHome';
import { CalendarScreen } from '../screens/CalendarScreen';
import { CommunityChores } from '../screens/CommunityChores';
import { CurfewUaOps } from '../screens/CurfewUaOps';
import { DailyCheckInJournal } from '../screens/DailyCheckInJournal';
import { GoalsDailyHabits } from '../screens/GoalsDailyHabits';
import { IntakeSignRules } from '../screens/IntakeSignRules';
import { LifeGoals } from '../screens/LifeGoals';
import { LoginRoleScreen } from '../screens/LoginRoleScreen';
import { MediaLibrary } from '../screens/MediaLibrary';
import { MeetingsFinder } from '../screens/MeetingsFinder';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ReportsFinanceScreen } from '../screens/ReportsFinanceScreen';
import { RequestsFeedback } from '../screens/RequestsFeedback';
import { ResidentHome } from '../screens/ResidentHome';
import { ResourcesGuide } from '../screens/ResourcesGuide';
import { SponsorPeerMessaging } from '../screens/SponsorPeerMessaging';
import { SponsorsDirectory } from '../screens/SponsorsDirectory';
import { SteadfastGame } from '../screens/SteadfastGame';
import { WorkspaceHub } from '../screens/WorkspaceHub';
import { AppThemeMode, ScreenId, UserRole } from '../types';
import { getNavigationForRole } from '../utils/operationsLogic';
import { GoogleSignInButton } from './GoogleSignInButton';
import { DryGroundLogo } from './ScreenChrome';

const DARK_ORIGIN_SCREENS = new Set<ScreenId>([
  'approach-1-home',
  'ai-coach',
  'meetings-finder',
  'curfew-ua-ops',
]);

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
    case 'ai-coach':
      return <AiRecoveryCoach />;
    case 'resources-guide':
      return <ResourcesGuide />;
    case 'requests-feedback':
      return <RequestsFeedback />;
    case 'admin-dashboard':
      return <AdminDashboard />;
    case 'curfew-ua-ops':
      return <CurfewUaOps />;
    case 'workspace-sync':
      return <WorkspaceHub />;
    case 'reports-finance':
      return <ReportsFinanceScreen />;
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
    case 'calendar-view':
      return <CalendarScreen />;
    case 'meetings-finder':
      return <MeetingsFinder />;
    case 'media-library':
      return <MediaLibrary />;
    case 'messaging':
      return <SponsorPeerMessaging />;
    case 'sponsors-directory':
      return <SponsorsDirectory />;
    case 'steadfast-game':
      return <SteadfastGame />;
    default:
      return <ResidentHome />;
  }
}

const ROLE_LABELS: Record<UserRole, { label: string; persona: string }> = {
  resident: { label: 'Resident', persona: 'Jordan Davis • Creekside' },
  house_manager: { label: 'House Manager', persona: 'Marcus Thorne • Staff' },
  admin: { label: 'Administrator', persona: 'Executive Ops • All 3 Homes' },
};

const THEME_BUTTONS: Array<{
  id: AppThemeMode;
  short: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'clean-light', short: 'Light', title: 'Clean Light Theme', icon: Sun },
  { id: 'modern-dark', short: 'Dark', title: 'Modern Dark Theme', icon: Moon },
  { id: 'wellness-earth', short: 'Earth', title: 'Wellness Earth Theme', icon: Leaf },
];

export const AppShell: React.FC = () => {
  const {
    activeRole,
    isLoggedIn,
    logoutToLogin,
    themeMode,
    setThemeMode,
    soundEnabled,
    toggleSoundEnabled,
    currentScreen,
    transition,
    history,
    navigate,
    goBack,
    toastMessage,
    showToast,
    rulesSigned,
    notifications,
    residents,
  } = useApp();
  const { user, signInWithGoogle, signOutUser, authError } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navSections = useMemo(() => getNavigationForRole(activeRole), [activeRole]);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const defaults: Record<string, boolean> = {};
    for (const sec of navSections) {
      defaults[sec.id] = sec.defaultOpen;
    }
    setOpenSections(defaults);
  }, [navSections]);

  if (!isLoggedIn) {
    return <LoginRoleScreen />;
  }

  if (currentScreen === 'steadfast-game') {
    return <SteadfastGame />;
  }

  const currentMeta =
    SCREENS_META.find((item) => item.id === currentScreen) ?? SCREENS_META[0];
  const activeNavLabel =
    navSections.flatMap((s) => s.items).find((i) => i.screen === currentScreen)?.label ??
    currentMeta.shortTitle;
  const unreadAlerts = notifications.filter((n) => n.unread).length;
  const overdueResidents = residents.filter((r) => r.balanceDue > 0).length;
  const roleInfo = ROLE_LABELS[activeRole];

  const handleAuthToggle = async () => {
    try {
      if (user) {
        await signOutUser();
        showToast('Signed out of Google account');
      } else {
        await signInWithGoogle();
        showToast('Signed in with Google — Workspace Suite ready');
      }
    } catch {
      if (authError) showToast(authError);
    }
  };

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleNavClick = (screen: ScreenId) => {
    navigate(screen, 'none');
    setMobileMenuOpen(false);
  };

  const mobileTabs: Array<{
    screen: ScreenId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> =
    activeRole === 'resident'
      ? [
          { screen: 'resident-home', label: 'Home', icon: Home },
          { screen: 'reports-finance', label: 'Rent', icon: CreditCard },
          { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
          { screen: 'ai-coach', label: 'Coach', icon: Sparkles },
        ]
      : activeRole === 'house_manager'
        ? [
            { screen: 'admin-dashboard', label: 'Overview', icon: Home },
            { screen: 'curfew-ua-ops', label: 'Curfew/UA', icon: ShieldCheck },
            { screen: 'reports-finance', label: 'Rent', icon: CreditCard },
            { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
          ]
        : [
            { screen: 'admin-dashboard', label: 'Executive', icon: Home },
            { screen: 'reports-finance', label: 'Finance', icon: CreditCard },
            { screen: 'workspace-sync', label: 'Forms', icon: Sparkles },
            { screen: 'notifications', label: 'Alerts', icon: Bell },
          ];

  const isSidebarDark = themeMode === 'modern-dark' || themeMode === 'wellness-earth';

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="flex flex-col min-h-0 flex-1">
        {/* Brand Header */}
        <div
          className="px-4 py-4 border-b flex items-center justify-between gap-2"
          style={{ borderColor: isSidebarDark ? 'rgba(255,255,255,0.1)' : 'var(--dg-border)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white p-0.5 shadow-xs overflow-hidden shrink-0">
              <DryGroundLogo className="w-full h-full rounded-lg" />
            </div>
            <div className="min-w-0">
              <p className="font-newsreader text-base font-semibold leading-tight truncate">
                Dry Ground
              </p>
              <p className="text-[11px] opacity-75 truncate">{roleInfo.persona}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role-Isolated Collapsible Sections */}
        <nav
          aria-label={`${roleInfo.label} Navigation`}
          className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-2"
        >
          {navSections.map((section) => {
            const isOpen = openSections[section.id] ?? section.defaultOpen;
            return (
              <div key={section.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider opacity-75 hover:opacity-100 transition cursor-pointer"
                >
                  <span>{section.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-0.5 pl-1">
                    {section.items.map((item) => {
                      const active = currentScreen === item.screen;
                      return (
                        <button
                          key={item.screen}
                          type="button"
                          onClick={() => handleNavClick(item.screen)}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition cursor-pointer"
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--dg-accent)',
                                  color: 'var(--dg-accent-fg)',
                                }
                              : undefined
                          }
                        >
                          <span className="truncate">{item.label}</span>
                          {item.badge === 'unread' && unreadAlerts > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white tabular-nums">
                              {unreadAlerts}
                            </span>
                          )}
                          {item.badge === 'overdue' && overdueResidents > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-slate-950 tabular-nums">
                              {overdueResidents}
                            </span>
                          )}
                          {item.badge === 'intake' && !rulesSigned && (
                            <span className="text-[10px] font-bold text-amber-500">Sign</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer: Google Account + Role Switch */}
      <div
        className="p-3 border-t space-y-2.5"
        style={{ borderColor: isSidebarDark ? 'rgba(255,255,255,0.1)' : 'var(--dg-border)' }}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-[11px] font-bold truncate">
              {user ? user.email : 'Google Workspace'}
            </p>
            <p className="text-[10px] opacity-70 truncate">
              {user ? 'Cloud Sync Active' : 'Connect for Forms & Gmail'}
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={handleAuthToggle}
              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white/10 hover:bg-white/20 cursor-pointer shrink-0"
            >
              Disconnect
            </button>
          ) : (
            <GoogleSignInButton onClick={handleAuthToggle} compact label="Sign in" />
          )}
        </div>

        <button
          type="button"
          data-testid="switch-role-btn"
          onClick={logoutToLogin}
          className="w-full py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition cursor-pointer"
          style={{
            borderColor: isSidebarDark ? 'rgba(255,255,255,0.18)' : 'var(--dg-border)',
          }}
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Switch Role / Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="h-dvh w-full flex overflow-hidden transition-colors duration-200"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      {/* Integrated Desktop Sidebar */}
      <aside
        className="hidden lg:flex w-[264px] shrink-0 flex-col border-r"
        style={{
          backgroundColor: 'var(--dg-sidebar)',
          color: 'var(--dg-sidebar-text)',
          borderColor: 'var(--dg-border)',
        }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[280px] max-w-[85vw] h-full border-r shadow-2xl"
            style={{
              backgroundColor: 'var(--dg-sidebar)',
              color: 'var(--dg-sidebar-text)',
              borderColor: 'var(--dg-border)',
            }}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Responsive App Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Integrated Top App Bar */}
        <header
          className="h-14 shrink-0 border-b px-3 sm:px-5 flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer"
              style={{ borderColor: 'var(--dg-border)' }}
            >
              <Menu className="w-4 h-4" />
            </button>

            {history.length > 1 && (
              <button
                type="button"
                aria-label="Go back"
                onClick={() => goBack()}
                className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold truncate">{activeNavLabel}</h1>
                <span
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide"
                  style={{ backgroundColor: 'var(--dg-accent-soft)', color: 'var(--dg-text)' }}
                >
                  <UserCheck className="w-3 h-3" />
                  {roleInfo.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* 3-Theme Mode Switcher */}
            <div
              role="group"
              aria-label="App theme"
              className="inline-flex items-center p-0.5 rounded-xl border"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
              }}
            >
              {THEME_BUTTONS.map((t) => {
                const Icon = t.icon;
                const active = themeMode === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    title={t.title}
                    data-testid={`theme-btn-${t.id}`}
                    onClick={() => setThemeMode(t.id)}
                    className="px-2 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--dg-accent)',
                            color: 'var(--dg-accent-fg)',
                          }
                        : { color: 'var(--dg-text-muted)' }
                    }
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">{t.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Sound On/Off Toggle */}
            <button
              type="button"
              aria-label={soundEnabled ? 'Mute app sound' : 'Unmute app sound'}
              title={soundEnabled ? 'Sound On' : 'Sound Muted'}
              data-testid="sound-toggle-btn"
              onClick={toggleSoundEnabled}
              className="w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: soundEnabled ? 'var(--dg-accent-soft)' : 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
              }}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
            </button>

            {/* Quick Notifications Button */}
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => navigate('notifications', 'none')}
              className="relative w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--dg-border)' }}
            >
              <Bell className="w-4 h-4" />
              {unreadAlerts > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadAlerts}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Full-Viewport Screen Content Stage */}
        <div
          className={`dg-screen-stage flex-1 min-h-0 w-full overflow-hidden relative ${
            DARK_ORIGIN_SCREENS.has(currentScreen) ? 'dg-adaptive-dark' : ''
          }`}
        >
          <div key={currentScreen} className={`w-full h-full screen-enter-${transition}`}>
            {renderScreen(currentScreen)}
          </div>

          {/* Toast Notification */}
          {toastMessage && (
            <div className="pointer-events-none fixed top-16 right-4 left-4 sm:left-auto z-50 flex justify-center sm:justify-end">
              <div className="px-4 py-2.5 rounded-xl bg-slate-900/95 text-white text-xs font-semibold shadow-lg border border-white/10 backdrop-blur-md max-w-sm">
                {toastMessage}
              </div>
            </div>
          )}
        </div>

        {/* Mobile Bottom Navigation Bar (4 Role-Specific Primary Tabs) */}
        <nav
          aria-label="Primary Mobile Navigation"
          className="lg:hidden shrink-0 border-t px-2 py-1.5 grid grid-cols-4 gap-1"
          style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = currentScreen === tab.screen;
            return (
              <button
                key={tab.screen}
                type="button"
                onClick={() => handleNavClick(tab.screen)}
                className="py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold cursor-pointer"
                style={
                  active
                    ? { backgroundColor: 'var(--dg-accent-soft)', color: 'var(--dg-text)' }
                    : { color: 'var(--dg-text-muted)' }
                }
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
