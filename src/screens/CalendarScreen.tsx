import React, { useCallback, useState } from 'react';
import { CalendarDays, Video } from 'lucide-react';
import { HouseCalendarView } from '../components/calendar/HouseCalendarView';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { DryGroundLogo } from '../components/ScreenChrome';
import {
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from '../components/WorkspaceConfirmModal';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

export const CalendarScreen: React.FC = () => {
  const { navigate, openWorkspaceTab, showToast } = useApp();
  const {
    user,
    googleAccessToken,
    connectGoogleWorkspace,
    clearGoogleAccessToken,
  } = useAuth();

  const [connecting, setConnecting] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<WorkspaceConfirmRequest | null>(null);

  const handleConnect = async () => {
    setConnecting(true);
    setStatusError(null);
    try {
      await connectGoogleWorkspace();
      showToast('Connected to Google Calendar — syncing live house schedule');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect Google Calendar.';
      setStatusError(msg);
      showToast(msg);
    } finally {
      setConnecting(false);
    }
  };

  const handleApiError = useCallback(
    (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Google Calendar request failed.';
      if (msg === 'GOOGLE_TOKEN_EXPIRED') {
        clearGoogleAccessToken();
        setStatusError(
          'Your Google Calendar session expired. Sign in with Google to reconnect.'
        );
        showToast('Session expired — please sign in with Google again');
      } else {
        setStatusError(msg);
        showToast(msg);
      }
    },
    [clearGoogleAccessToken, showToast]
  );

  const runConfirmed = async () => {
    if (!pendingConfirm) return;
    setBusyAction(true);
    setStatusError(null);
    try {
      await pendingConfirm.onConfirm();
    } finally {
      setBusyAction(false);
      setPendingConfirm(null);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#F6F3EC] text-slate-900 overflow-hidden">
      {/* Top Bar */}
      <header className="shrink-0 bg-white border-b border-stone-200 px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl border border-stone-200 bg-white p-0.5 shrink-0 overflow-hidden">
            <DryGroundLogo className="w-full h-full rounded-lg" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-stone-500 truncate">
              Dry Ground Recovery · Creekside, Whitaker &amp; Benzing
            </p>
            <h1 className="text-lg font-bold text-[#102E24] tracking-tight truncate">
              House &amp; Recovery Calendar
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openWorkspaceTab('meet-calendar')}
            className="px-3 py-1.5 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Video className="w-3.5 h-3.5 text-emerald-800" />
            <span>Meet &amp; Minutes</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('meetings-finder', 'push')}
            className="px-3 py-1.5 rounded-xl bg-[#102E24] hover:bg-[#194536] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Meetings Map</span>
          </button>
        </div>
      </header>

      {/* Main Scroll Area */}
      <main className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Google Calendar Connection Strip */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-bold text-[#102E24]">
              {googleAccessToken
                ? `Connected to Google Calendar${user?.email ? ` · ${user.email}` : ''}`
                : 'Connect Google Calendar for Live Sync & Two-Way RSVPs'}
            </p>
            <p className="text-xs text-stone-500">
              {googleAccessToken
                ? 'Showing live Google Calendar events alongside Dry Ground house meetings, NA/AA fellowships, and recovery milestones.'
                : 'Browse the Nashville Dry Ground house schedule now, or sign in with Google to sync your personal Google Calendar and send live RSVPs.'}
            </p>
          </div>
          {!googleAccessToken && (
            <GoogleSignInButton
              onClick={handleConnect}
              loading={connecting}
              label="Connect Google Calendar"
              className="shrink-0"
            />
          )}
        </div>

        {statusError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 font-medium flex items-center justify-between gap-3"
          >
            <span>{statusError}</span>
            <button
              type="button"
              onClick={() => setStatusError(null)}
              className="text-rose-700 font-semibold hover:underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <HouseCalendarView
          onRequireConfirm={setPendingConfirm}
          onApiError={handleApiError}
        />
      </main>

      <WorkspaceConfirmModal
        request={pendingConfirm}
        busy={busyAction}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={runConfirmed}
      />
    </div>
  );
};
