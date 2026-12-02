import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Leaf,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { DryGroundLogo } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { AppThemeMode, UserRole } from '../types';

const ROLE_OPTIONS: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  persona: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'resident',
    title: 'Resident Portal',
    subtitle: 'Personal recovery, meetings, house chores & rent',
    persona: 'Jordan Davis • Creekside House',
    highlights: [
      'Private check-ins, AI Coach & Recovery Audio',
      'Pay weekly rent via Venmo & view receipts',
      'House chores, rides, calendar & NA/AA map',
    ],
    icon: UserCheck,
  },
  {
    role: 'house_manager',
    title: 'House Manager',
    subtitle: 'Daily house ops, curfew muster, UA & rent collection',
    persona: 'Marcus Thorne • Creekside & Whitaker',
    highlights: [
      'Curfew muster & 12-panel rapid UA screening',
      'Rent ledger, Venmo requests & SMS reminders',
      'Chore audits, pass approvals & house chat',
    ],
    icon: Users,
  },
  {
    role: 'admin',
    title: 'Administrator',
    subtitle: 'Executive oversight, Google Forms intake & finance reports',
    persona: 'Director Operations • All 3 Nashville Houses',
    highlights: [
      'Google Forms intake auto-populates roster & billing',
      'All-house financials, Venmo ledger & CSV/Sheets reports',
      'Resident 360 drill-down & executive alerts',
    ],
    icon: Building2,
  },
];

const THEME_OPTIONS: Array<{
  id: AppThemeMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'clean-light', label: 'Clean Light', icon: Sun },
  { id: 'modern-dark', label: 'Modern Dark', icon: Moon },
  { id: 'wellness-earth', label: 'Wellness Earth', icon: Leaf },
];

export const LoginRoleScreen: React.FC = () => {
  const { loginAsRole, themeMode, setThemeMode, showToast } = useApp();
  const { user, signInWithGoogle, authError } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('resident');
  const [busyGoogle, setBusyGoogle] = useState(false);

  const selectedMeta =
    ROLE_OPTIONS.find((item) => item.role === selectedRole) ?? ROLE_OPTIONS[0];

  const handleGoogleSignIn = async () => {
    setBusyGoogle(true);
    try {
      await signInWithGoogle();
      showToast(`Signed in with Google — entering ${selectedMeta.title}`);
      loginAsRole(selectedRole);
    } catch {
      if (authError) showToast(authError);
    } finally {
      setBusyGoogle(false);
    }
  };

  return (
    <div
      className="min-h-dvh w-full flex flex-col justify-between transition-colors duration-200"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      {/* Top Bar */}
      <header
        className="w-full border-b px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl border p-1 flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <DryGroundLogo className="w-full h-full rounded-lg" />
          </div>
          <div>
            <p className="font-newsreader text-lg font-semibold leading-tight">
              Dry Ground Recovery
            </p>
            <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
              Nashville Men&apos;s Sober Living • Creekside • Whitaker • Benzing
            </p>
          </div>
        </div>

        {/* 3-Mode Global Theme Switcher */}
        <div
          role="group"
          aria-label="Color Theme"
          className="inline-flex items-center p-1 rounded-xl border gap-1"
          style={{ backgroundColor: 'var(--dg-surface-muted)', borderColor: 'var(--dg-border)' }}
        >
          {THEME_OPTIONS.map((t) => {
            const Icon = t.icon;
            const active = themeMode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeMode(t.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--dg-accent)',
                        color: 'var(--dg-accent-fg)',
                      }
                    : {
                        color: 'var(--dg-text-muted)',
                      }
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Centered Login & Role Selection */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 flex flex-col justify-center gap-8">
        <div className="max-w-2xl space-y-2">
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: 'var(--dg-text-muted)' }}
          >
            Role-Isolated Recovery Housing Platform
          </p>
          <h1 className="font-newsreader text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            Sign in to your Dry Ground workspace
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--dg-text-muted)' }}>
            Choose your role below. Residents see only their personal recovery tools, house
            calendar, and rent balance — while House Managers and Administrators access compliance,
            Google Forms intake pipelines, and financial reporting.
          </p>
        </div>

        {/* 3 Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ROLE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = selectedRole === option.role;
            return (
              <button
                key={option.role}
                type="button"
                data-testid={`role-card-${option.role}`}
                onClick={() => setSelectedRole(option.role)}
                className="text-left rounded-2xl p-5 border-2 transition-all flex flex-col justify-between gap-4 cursor-pointer"
                style={{
                  backgroundColor: 'var(--dg-surface)',
                  borderColor: isSelected ? 'var(--dg-accent)' : 'var(--dg-border)',
                  boxShadow: isSelected ? '0 10px 30px -10px rgba(16, 46, 36, 0.25)' : 'none',
                }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--dg-accent)'
                          : 'var(--dg-surface-muted)',
                        color: isSelected ? 'var(--dg-accent-fg)' : 'var(--dg-text)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className="w-6 h-6 rounded-full border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: isSelected ? 'var(--dg-accent)' : 'transparent',
                        borderColor: isSelected ? 'var(--dg-accent)' : 'var(--dg-border)',
                        color: 'var(--dg-accent-fg)',
                      }}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-bold">{option.title}</h2>
                    <p className="text-xs mt-1 leading-snug" style={{ color: 'var(--dg-text-muted)' }}>
                      {option.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--dg-border)' }}>
                    {option.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2"
                        style={{ color: 'var(--dg-text-muted)' }}
                      >
                        <span
                          className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: 'var(--dg-accent)' }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p
                  className="text-[11px] font-semibold pt-2 border-t truncate"
                  style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}
                >
                  {option.persona}
                </p>
              </button>
            );
          })}
        </div>

        {/* Sign-In & Continue Action Strip */}
        <div
          className="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">
                {user
                  ? `Signed in as ${user.displayName || user.email}`
                  : `Ready to enter ${selectedMeta.title}`}
              </p>
              <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                {user
                  ? 'Google Cloud & Workspace Suite connected for your session.'
                  : 'Enter immediately or sign in with Google for live Forms, Calendar, Gmail & Sheets sync.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!user && (
              <GoogleSignInButton
                onClick={handleGoogleSignIn}
                loading={busyGoogle}
                label="Sign in with Google"
              />
            )}
            <button
              type="button"
              data-testid="enter-portal-btn"
              onClick={() => loginAsRole(selectedRole)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 shadow-sm transition hover:opacity-95 cursor-pointer"
              style={{
                backgroundColor: 'var(--dg-accent)',
                color: 'var(--dg-accent-fg)',
              }}
            >
              <span>Enter {selectedMeta.title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer
        className="px-5 sm:px-8 py-3 border-t text-xs flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--dg-surface)',
          borderColor: 'var(--dg-border)',
          color: 'var(--dg-text-muted)',
        }}
      >
        <span>Dry Ground Recovery Housing • Nashville, TN</span>
        <span>Private Resident Journals &amp; AI Coach Chats Remain Strictly Confidential</span>
      </footer>
    </div>
  );
};
