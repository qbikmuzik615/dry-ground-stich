import React, { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Compass,
  CreditCard,
  FileSpreadsheet,
  Headphones,
  HeartHandshake,
  Home,
  Inbox,
  Leaf,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Users,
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

const SCREEN_ICONS: Partial<Record<ScreenId, React.ComponentType<{ className?: string }>>> = {
  'resident-home': Home,
  'admin-dashboard': Home,
  'daily-checkin': CheckCircle2,
  'goals-habits': Target,
  'life-goals': Compass,
  'ai-coach': Sparkles,
  'steadfast-game': Anchor,
  'reports-finance': CreditCard,
  'community-chores': ClipboardList,
  'intake-rules': BookOpen,
  'requests-feedback': Inbox,
  notifications: Bell,
  'calendar-view': CalendarDays,
  'meetings-finder': MapPin,
  messaging: MessageCircle,
  'sponsors-directory': HeartHandshake,
  'media-library': Headphones,
  'resources-guide': Compass,
  'curfew-ua-ops': ShieldCheck,
  'workspace-sync': FileSpreadsheet,
};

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
  resident: { label: 'Resident', persona: 'Jordan Davis · Creekside' },
  house_manager: { label: 'House Manager', persona: 'Marcus Thorne · Staff' },
  admin: { label: 'Administrator', persona: 'Executive Ops · 3 Homes' },
};

const THEME_BUTTONS: Array<{
  id: AppThemeMode;
  short: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'wellness-earth',
    short: 'Earth',
    title: 'Wellness Earth',
    description: 'Warm linen & Tennessee oak',
    icon: Leaf,
  },
  {
    id: 'clean-light',
    short: 'Light',
    title: 'Clean Light',
    description: 'Crisp alabaster & deep pine',
    icon: Sun,
  },
  {
    id: 'modern-dark',
    short: 'Dark',
    title: 'Modern Dark',
    description: 'Midnight slate & soft emerald',
    icon: Moon,
  },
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

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);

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
    setDrawerOpen(false);
  };

  // Mobile 5-slot dock: 2 left tabs + raised center action button + 2 right tabs
  const dockConfig: {
    left: Array<{ screen: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }>;
    center: { screen: ScreenId; ariaLabel: string; icon: React.ComponentType<{ className?: string }> };
    right: Array<{ screen: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }>;
  } =
    activeRole === 'resident'
      ? {
          left: [
            { screen: 'resident-home', label: 'Home', icon: Home },
            { screen: 'reports-finance', label: 'Rent', icon: CreditCard },
          ],
          center: { screen: 'daily-checkin', ariaLabel: 'Daily Check-In', icon: Plus },
          right: [
            { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
            { screen: 'ai-coach', label: 'Coach', icon: Sparkles },
          ],
        }
      : activeRole === 'house_manager'
        ? {
            left: [
              { screen: 'admin-dashboard', label: 'Overview', icon: Home },
              { screen: 'reports-finance', label: 'Rent', icon: CreditCard },
            ],
            center: { screen: 'curfew-ua-ops', ariaLabel: 'Curfew & UA Muster', icon: ShieldCheck },
            right: [
              { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
              { screen: 'workspace-sync', label: 'Workspace', icon: FileSpreadsheet },
            ],
          }
        : {
            left: [
              { screen: 'admin-dashboard', label: 'Executive', icon: Home },
              { screen: 'reports-finance', label: 'Finance', icon: CreditCard },
            ],
            center: { screen: 'workspace-sync', ariaLabel: 'Sync Google Forms Intake', icon: Plus },
            right: [
              { screen: 'curfew-ua-ops', label: 'Compliance', icon: ShieldCheck },
              { screen: 'notifications', label: 'Alerts', icon: Bell },
            ],
          };

  // Tablet 76px compact icon rail items (6 core role destinations)
  const tabletRailItems: Array<{
    screen: ScreenId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }> =
    activeRole === 'resident'
      ? [
          { screen: 'resident-home', label: 'Home', icon: Home },
          { screen: 'daily-checkin', label: 'Check-In', icon: CheckCircle2 },
          { screen: 'reports-finance', label: 'Rent', icon: CreditCard },
          { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
          { screen: 'ai-coach', label: 'Coach', icon: Sparkles },
          { screen: 'media-library', label: 'Audio', icon: Headphones },
        ]
      : activeRole === 'house_manager'
        ? [
            { screen: 'admin-dashboard', label: 'Overview', icon: Home },
            { screen: 'curfew-ua-ops', label: 'Curfew', icon: ShieldCheck },
            { screen: 'reports-finance', label: 'Rent', icon: CreditCard, badgeCount: overdueResidents },
            { screen: 'community-chores', label: 'Chores', icon: ClipboardList },
            { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
            { screen: 'workspace-sync', label: 'Forms', icon: FileSpreadsheet },
          ]
        : [
            { screen: 'admin-dashboard', label: 'Overview', icon: Home },
            { screen: 'reports-finance', label: 'Finance', icon: CreditCard, badgeCount: overdueResidents },
            { screen: 'workspace-sync', label: 'Forms', icon: FileSpreadsheet },
            { screen: 'curfew-ua-ops', label: 'Curfew', icon: ShieldCheck },
            { screen: 'calendar-view', label: 'Calendar', icon: CalendarDays },
            { screen: 'notifications', label: 'Alerts', icon: Bell, badgeCount: unreadAlerts },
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
            <div className="w-10 h-10 rounded-xl bg-white p-0.5 shadow-sm overflow-hidden shrink-0">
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
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center opacity-80 hover:opacity-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role-Isolated Collapsible Sections */}
        <nav
          aria-label={`${roleInfo.label} Navigation`}
          className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-3"
        >
          {navSections.map((section) => {
            const isOpen = openSections[section.id] ?? section.defaultOpen;
            return (
              <div key={section.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-[0.12em] opacity-65 hover:opacity-100 transition cursor-pointer"
                >
                  <span>{section.label}</span>
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-0.5">
                    {section.items.map((item) => {
                      const active = currentScreen === item.screen;
                      const ItemIcon = SCREEN_ICONS[item.screen] ?? Users;
                      return (
                        <button
                          key={item.screen}
                          type="button"
                          onClick={() => handleNavClick(item.screen)}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2.5 transition dg-tactile cursor-pointer"
                          style={
                            active
                              ? {
                                  backgroundColor:
                                    themeMode === 'wellness-earth'
                                      ? 'rgba(255,255,255,0.14)'
                                      : 'var(--dg-accent)',
                                  color:
                                    themeMode === 'wellness-earth'
                                      ? '#FFFFFF'
                                      : 'var(--dg-accent-fg)',
                                }
                              : undefined
                          }
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <ItemIcon className={`w-4 h-4 shrink-0 ${active ? 'opacity-100' : 'opacity-70'}`} />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.badge === 'unread' && unreadAlerts > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white tabular-nums">
                              {unreadAlerts}
                            </span>
                          )}
                          {item.badge === 'overdue' && overdueResidents > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-400 text-slate-950 tabular-nums">
                              {overdueResidents}
                            </span>
                          )}
                          {item.badge === 'intake' && !rulesSigned && (
                            <span className="text-[10px] font-bold text-amber-400">Sign</span>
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
              {user ? 'Cloud Sync Active' : 'Connect Forms & Gmail'}
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={handleAuthToggle}
              className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-white/10 hover:bg-white/20 cursor-pointer shrink-0"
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
          className="w-full min-h-[40px] py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition hover:opacity-90 cursor-pointer"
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
      {/* 1. DESKTOP FULL SIDEBAR (1024px+) */}
      <aside
        className="hidden lg:flex w-[268px] shrink-0 flex-col border-r"
        style={{
          backgroundColor: 'var(--dg-sidebar)',
          color: 'var(--dg-sidebar-text)',
          borderColor: 'var(--dg-border)',
        }}
      >
        {renderSidebarContent()}
      </aside>

      {/* 2. TABLET COMPACT ICON RAIL (768px – 1023px, iPad Portrait/Mini) */}
      <aside
        aria-label="Tablet Navigation Rail"
        className="hidden md:flex lg:hidden w-[80px] shrink-0 flex-col items-center justify-between py-3.5 border-r"
        style={{
          backgroundColor: 'var(--dg-sidebar)',
          color: 'var(--dg-sidebar-text)',
          borderColor: 'var(--dg-border)',
        }}
      >
        <div className="flex flex-col items-center gap-3 w-full px-2">
          <button
            type="button"
            aria-label="Expand full navigation drawer"
            onClick={() => setDrawerOpen(true)}
            className="w-11 h-11 rounded-2xl bg-white p-0.5 shadow-sm overflow-hidden dg-tactile cursor-pointer"
            title="Open Full Menu"
          >
            <DryGroundLogo className="w-full h-full rounded-xl" />
          </button>

          <button
            type="button"
            aria-label="Open full menu"
            onClick={() => setDrawerOpen(true)}
            className="w-11 h-9 rounded-xl flex items-center justify-center opacity-75 hover:opacity-100 transition cursor-pointer"
            style={{
              backgroundColor: isSidebarDark ? 'rgba(255,255,255,0.08)' : 'var(--dg-surface-muted)',
            }}
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="w-8 h-px opacity-15 my-0.5" style={{ backgroundColor: 'currentColor' }} />

          <nav className="flex flex-col items-center gap-1.5 w-full">
            {tabletRailItems.map((item) => {
              const Icon = item.icon;
              const active = currentScreen === item.screen;
              return (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => handleNavClick(item.screen)}
                  className="relative w-full py-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition dg-tactile cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor:
                            themeMode === 'wellness-earth'
                              ? 'rgba(255,255,255,0.16)'
                              : 'var(--dg-accent)',
                          color:
                            themeMode === 'wellness-earth' ? '#FFFFFF' : 'var(--dg-accent-fg)',
                        }
                      : { opacity: 0.78 }
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-semibold tracking-tight leading-none">
                    {item.label}
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          aria-label="Switch Role or Sign Out"
          onClick={logoutToLogin}
          title="Switch Role / Sign Out"
          className="w-11 h-11 rounded-2xl flex items-center justify-center border opacity-80 hover:opacity-100 transition cursor-pointer"
          style={{
            borderColor: isSidebarDark ? 'rgba(255,255,255,0.18)' : 'var(--dg-border)',
          }}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </aside>

      {/* SLIDE-OVER FULL MENU DRAWER (Mobile & Tablet Expand) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50 backdrop-blur-xs flex"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[288px] max-w-[86vw] h-full border-r shadow-2xl"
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

      {/* MAIN RESPONSIVE APP STAGE */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Top App Bar — Clean 52px on mobile, 56px on tablet/desktop */}
        <header
          className="h-[52px] md:h-14 shrink-0 border-b px-3 md:px-5 flex items-center justify-between gap-2 backdrop-blur-md z-20"
          style={{ backgroundColor: 'var(--dg-glass)', borderColor: 'var(--dg-border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="md:hidden min-w-[44px] min-h-[44px] -ml-1 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {history.length > 1 && (
              <button
                type="button"
                aria-label="Go back"
                onClick={() => goBack()}
                className="min-w-[38px] min-h-[38px] rounded-xl border flex items-center justify-center shrink-0 cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}

            <div className="min-w-0">
              <h1 className="text-[15px] md:text-base font-bold tracking-tight truncate leading-tight">
                {activeNavLabel}
              </h1>
              <p
                className="hidden sm:block text-[11px] truncate leading-tight"
                style={{ color: 'var(--dg-text-muted)' }}
              >
                {roleInfo.label} · {roleInfo.persona}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            {/* Tablet & Desktop inline 3-Theme Switcher */}
            <div
              role="group"
              aria-label="App theme"
              className="hidden md:inline-flex items-center p-0.5 rounded-xl border"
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
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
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
                    <span>{t.short}</span>
                  </button>
                );
              })}
            </div>

            {/* Tablet & Desktop Sound Toggle */}
            <button
              type="button"
              aria-label={soundEnabled ? 'Mute app sound' : 'Unmute app sound'}
              title={soundEnabled ? 'Sound On' : 'Sound Muted'}
              data-testid="sound-toggle-btn"
              onClick={toggleSoundEnabled}
              className="hidden md:flex w-9 h-9 rounded-xl border items-center justify-center cursor-pointer"
              style={{
                backgroundColor: soundEnabled ? 'var(--dg-accent-soft)' : 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
              }}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-60" />
              )}
            </button>

            {/* Mobile Appearance & Sound Sheet Trigger */}
            <button
              type="button"
              aria-label="Appearance, sound and role settings"
              data-testid="mobile-settings-btn"
              onClick={() => setSettingsSheetOpen(true)}
              className="md:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
            >
              <SlidersHorizontal className="w-[19px] h-[19px]" />
            </button>

            {/* Notifications Bell */}
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => navigate('notifications', 'none')}
              className="relative min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:w-9 md:h-9 rounded-xl md:border flex items-center justify-center cursor-pointer"
              style={{ borderColor: 'var(--dg-border)' }}
            >
              <Bell className="w-[19px] h-[19px] md:w-4 md:h-4" />
              {unreadAlerts > 0 && (
                <span className="absolute top-1.5 right-1.5 md:-top-1 md:-right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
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
              <div className="px-4 py-2.5 rounded-2xl bg-slate-900/95 text-white text-xs font-semibold shadow-xl border border-white/10 backdrop-blur-md max-w-sm">
                {toastMessage}
              </div>
            </div>
          )}
        </div>

        {/* 3. MOBILE FLOATING GLASS BOTTOM DOCK WITH SIGNATURE RAISED CENTER FAB (<768px) */}
        <nav
          aria-label="Primary Mobile Navigation"
          className="md:hidden shrink-0 border-t px-2 pt-1.5 pb-2 pb-safe backdrop-blur-xl relative z-30"
          style={{
            backgroundColor: 'var(--dg-glass)',
            borderColor: 'var(--dg-border)',
          }}
        >
          <div className="grid grid-cols-5 items-center max-w-md mx-auto h-[52px]">
            {dockConfig.left.map((tab) => {
              const Icon = tab.icon;
              const active = currentScreen === tab.screen;
              return (
                <button
                  key={tab.screen}
                  type="button"
                  onClick={() => handleNavClick(tab.screen)}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 dg-tactile cursor-pointer"
                  style={{ color: active ? 'var(--dg-accent)' : 'var(--dg-text-muted)' }}
                >
                  <Icon className="w-[21px] h-[21px]" />
                  <span className={`text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                  <span
                    className={`w-1 h-1 rounded-full transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}
                    style={{ backgroundColor: 'var(--dg-accent)' }}
                  />
                </button>
              );
            })}

            {/* Raised Center Primary Action FAB */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                aria-label={dockConfig.center.ariaLabel}
                data-testid="mobile-center-fab"
                onClick={() => handleNavClick(dockConfig.center.screen)}
                className="-mt-7 w-14 h-14 rounded-full flex items-center justify-center dg-tactile cursor-pointer border-4"
                style={{
                  backgroundColor: 'var(--dg-accent)',
                  color: 'var(--dg-accent-fg)',
                  borderColor: 'var(--dg-canvas)',
                  boxShadow: 'var(--dg-shadow-elevated)',
                }}
              >
                <dockConfig.center.icon className="w-6 h-6" />
              </button>
            </div>

            {dockConfig.right.map((tab) => {
              const Icon = tab.icon;
              const active = currentScreen === tab.screen;
              return (
                <button
                  key={tab.screen}
                  type="button"
                  onClick={() => handleNavClick(tab.screen)}
                  className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 dg-tactile cursor-pointer"
                  style={{ color: active ? 'var(--dg-accent)' : 'var(--dg-text-muted)' }}
                >
                  <Icon className="w-[21px] h-[21px]" />
                  <span className={`text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                    {tab.label}
                  </span>
                  <span
                    className={`w-1 h-1 rounded-full transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}
                    style={{ backgroundColor: 'var(--dg-accent)' }}
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* MOBILE APPEARANCE, SOUND & ROLE BOTTOM SHEET */}
      {settingsSheetOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/50 backdrop-blur-xs flex items-end"
          onClick={() => setSettingsSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl border-t p-5 pb-7 pb-safe space-y-5 shadow-2xl screen-enter-slide_up"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="w-10 h-1.5 rounded-full mx-auto opacity-25" style={{ backgroundColor: 'var(--dg-text)' }} />

            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-newsreader text-xl font-semibold">Display &amp; Audio</h2>
                <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                  {roleInfo.label} · {roleInfo.persona}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close settings sheet"
                onClick={() => setSettingsSheetOpen(false)}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Visual Themes */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--dg-text-muted)' }}>
                Color Theme
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {THEME_BUTTONS.map((t) => {
                  const Icon = t.icon;
                  const active = themeMode === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-testid={`sheet-theme-${t.id}`}
                      onClick={() => setThemeMode(t.id)}
                      className="min-h-[76px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 text-center transition dg-tactile cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--dg-accent-soft)' : 'var(--dg-surface-muted)',
                        borderColor: active ? 'var(--dg-accent)' : 'transparent',
                        color: 'var(--dg-text)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-bold">{t.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sound Toggle Row */}
            <button
              type="button"
              onClick={toggleSoundEnabled}
              className="w-full min-h-[54px] px-4 rounded-2xl border flex items-center justify-between cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface-muted)', borderColor: 'var(--dg-border)' }}
            >
              <span className="flex items-center gap-3 text-sm font-semibold">
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5 opacity-60" />}
                <span>Chimes, Ambient Audio &amp; Guided Voice</span>
              </span>
              <span
                className="text-xs font-bold"
                style={{ color: soundEnabled ? 'var(--dg-accent)' : 'var(--dg-text-muted)' }}
              >
                {soundEnabled ? 'On' : 'Muted'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsSheetOpen(false);
                logoutToLogin();
              }}
              className="w-full min-h-[48px] rounded-2xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
            >
              <LogOut className="w-4 h-4" />
              <span>Switch Role / Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
