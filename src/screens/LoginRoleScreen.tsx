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
import sanctuaryHeroImg from '../assets/images/dry_ground_sanctuary_hero_1796213319001.jpg';
import duskHarborImg from '../assets/images/nashville_harbor_dusk_1796213318633.jpg';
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
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'resident',
    title: 'Resident Portal',
    subtitle: 'Personal recovery, meetings, chores & Venmo rent',
    persona: 'Jordan Davis · Creekside House',
    summary: 'Private check-ins, AI Coach, Recovery Audio & personal rent receipts',
    icon: UserCheck,
  },
  {
    role: 'house_manager',
    title: 'House Manager',
    subtitle: 'Daily house ops, curfew muster, UA & rent collection',
    persona: 'Marcus Thorne · Creekside & Whitaker',
    summary: 'Curfew logs, 12-panel UA tracking, Venmo requests & SMS reminders',
    icon: Users,
  },
  {
    role: 'admin',
    title: 'Administrator',
    subtitle: 'Executive finance, Google Forms intake & drill-downs',
    persona: 'Director Operations · All 3 Nashville Homes',
    summary: 'Live Google Forms intake pipeline, all-house financials & CSV/Sheets reports',
    icon: Building2,
  },
];

const THEME_OPTIONS: Array<{
  id: AppThemeMode;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'wellness-earth', label: 'Wellness Earth', short: 'Earth', icon: Leaf },
  { id: 'clean-light', label: 'Clean Light', short: 'Light', icon: Sun },
  { id: 'modern-dark', label: 'Modern Dark', short: 'Dark', icon: Moon },
];

export const LoginRoleScreen: React.FC = () => {
  const { loginAsRole, themeMode, setThemeMode, showToast } = useApp();
  const { user, signInWithGoogle, authError } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>('resident');
  const [busyGoogle, setBusyGoogle] = useState(false);

  const selectedMeta =
    ROLE_OPTIONS.find((item) => item.role === selectedRole) ?? ROLE_OPTIONS[0];
  const heroPhoto = themeMode === 'modern-dark' ? duskHarborImg : sanctuaryHeroImg;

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
      className="min-h-dvh w-full flex flex-col lg:grid lg:grid-cols-12 transition-colors duration-300"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      {/* LEFT / TOP EDITORIAL SANCTUARY HERO */}
      <section className="relative h-[240px] sm:h-[280px] lg:h-auto lg:min-h-dvh lg:col-span-5 overflow-hidden shrink-0 flex flex-col justify-between p-5 sm:p-8 lg:p-10 text-white">
        <img
          src={heroPhoto}
          alt="Dry Ground Recovery sunlit craftsman sanctuary porch in Nashville, Tennessee"
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              themeMode === 'modern-dark'
                ? 'linear-gradient(180deg, rgba(9,14,22,0.52) 0%, rgba(9,14,22,0.34) 45%, rgba(9,14,22,0.92) 100%)'
                : 'linear-gradient(180deg, rgba(16,46,36,0.44) 0%, rgba(16,46,36,0.22) 45%, rgba(16,38,30,0.88) 100%)',
          }}
        />

        {/* Brand Mark + Mobile/Tablet Theme Toggle */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/95 p-0.5 shadow-md overflow-hidden shrink-0">
              <DryGroundLogo className="w-full h-full rounded-xl" />
            </div>
            <div>
              <p className="font-newsreader text-lg font-semibold leading-tight tracking-tight text-white">
                Dry Ground Recovery
              </p>
              <p className="text-[11px] text-white/80 font-medium">
                Nashville, Tennessee
              </p>
            </div>
          </div>

          {/* Floating Glass Theme Switcher on Mobile/Tablet */}
          <div
            role="group"
            aria-label="Color Theme"
            className="lg:hidden inline-flex items-center p-1 rounded-xl bg-black/35 backdrop-blur-md border border-white/15 gap-0.5"
          >
            {THEME_OPTIONS.map((t) => {
              const Icon = t.icon;
              const active = themeMode === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-label={t.label}
                  onClick={() => setThemeMode(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition cursor-pointer ${
                    active ? 'bg-white text-slate-950 shadow-sm' : 'text-white/80 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sanctuary Editorial Anchor Copy */}
        <div className="relative z-10 space-y-2.5 pb-4 lg:pb-0 max-w-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200/95">
            Men&apos;s Sober Living Fellowship
          </p>
          <h1 className="font-newsreader italic text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.12] tracking-tight text-white">
            Steadfast footing. One day at a time.
          </h1>
          <p className="hidden lg:block text-sm text-white/80 leading-relaxed pt-1">
            Structured recovery housing across South Nashville — connecting personal sobriety,
            transparent Venmo rent ledgers, and live Google Workspace intake operations in one calm
            space.
          </p>
          <p className="text-xs text-white/75 font-medium pt-1">
            Creekside Dr · Whitaker Dr · Benzing Rd
          </p>
        </div>
      </section>

      {/* RIGHT / BOTTOM INTERACTIVE ROLE WORKSPACE */}
      <main
        className="relative z-20 -mt-5 lg:mt-0 flex-1 lg:col-span-7 rounded-t-[28px] lg:rounded-none px-5 sm:px-8 lg:px-12 py-6 sm:py-8 lg:py-10 flex flex-col justify-between gap-6"
        style={{ backgroundColor: 'var(--dg-canvas)' }}
      >
        {/* Desktop Top Theme Switcher Row */}
        <div className="hidden lg:flex items-center justify-between gap-3">
          <p className="text-xs font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
            Select your role to launch an isolated workspace
          </p>
          <div
            role="group"
            aria-label="Color Theme"
            className="inline-flex items-center p-1 rounded-xl border gap-0.5"
            style={{
              backgroundColor: 'var(--dg-surface-muted)',
              borderColor: 'var(--dg-border)',
            }}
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
                      ? { backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }
                      : { color: 'var(--dg-text-muted)' }
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Core Role Selection Stack */}
        <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-newsreader text-2xl sm:text-3xl font-semibold tracking-tight">
              Choose your portal
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--dg-text-muted)' }}>
              Residents only see their private recovery journey and personal rent. Staff portals
              stay strictly separate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-1 gap-3">
            {ROLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedRole === option.role;
              return (
                <button
                  key={option.role}
                  type="button"
                  data-testid={`role-card-${option.role}`}
                  onClick={() => setSelectedRole(option.role)}
                  className="text-left rounded-[22px] p-4 sm:p-5 border-2 transition-all dg-tactile flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--dg-surface)',
                    borderColor: isSelected ? 'var(--dg-accent)' : 'var(--dg-border)',
                    boxShadow: isSelected ? 'var(--dg-shadow-elevated)' : 'var(--dg-shadow-card)',
                  }}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--dg-accent)'
                          : 'var(--dg-accent-soft)',
                        color: isSelected ? 'var(--dg-accent-fg)' : 'var(--dg-text)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[15px] font-bold leading-snug">{option.title}</h3>
                      </div>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: 'var(--dg-text-muted)' }}
                      >
                        {option.summary}
                      </p>
                      <p
                        className="text-[11px] font-semibold pt-0.5 truncate"
                        style={{ color: 'var(--dg-text)' }}
                      >
                        {option.persona}
                      </p>
                    </div>
                  </div>

                  <span
                    className="hidden lg:flex w-6 h-6 rounded-full border items-center justify-center shrink-0"
                    style={{
                      backgroundColor: isSelected ? 'var(--dg-accent)' : 'transparent',
                      borderColor: isSelected ? 'var(--dg-accent)' : 'var(--dg-border)',
                      color: 'var(--dg-accent-fg)',
                    }}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary Action & Google Sign-In Bar */}
          <div
            className="rounded-[22px] dg-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">
                  {user
                    ? `Connected as ${user.displayName || user.email}`
                    : `Ready for ${selectedMeta.title}`}
                </p>
                <p className="text-xs leading-snug" style={{ color: 'var(--dg-text-muted)' }}>
                  {user
                    ? 'Google Workspace Forms, Calendar & Gmail synced.'
                    : 'Enter now or connect Google for live Workspace sync.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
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
                className="min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 dg-tactile cursor-pointer"
                style={{
                  backgroundColor: 'var(--dg-accent)',
                  color: 'var(--dg-accent-fg)',
                  boxShadow: 'var(--dg-shadow-card)',
                }}
              >
                <span>Enter {selectedMeta.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Confidentiality Footer */}
        <footer
          className="pt-3 border-t text-[11px] flex flex-wrap items-center justify-between gap-2"
          style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}
        >
          <span>Dry Ground Recovery Housing · Nashville, TN</span>
          <span>Private journals &amp; AI Coach remain strictly confidential</span>
        </footer>
      </main>
    </div>
  );
};
