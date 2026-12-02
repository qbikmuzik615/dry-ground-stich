import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FlaskConical,
  HardDrive,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { DryGroundLogo } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import type { CurfewMusterEntry, UaScreenEntry } from '../types';

type CurfewFilter = 'all' | 'checked' | 'pending' | 'passes';

export const CurfewUaOps: React.FC = () => {
  const {
    navigate,
    curfewLogs,
    logCurfewCheckIn,
    verifyCurfewEntry,
    uaScreens,
    recordUaScreen,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<CurfewFilter>('all');
  const [countdownSeconds, setCountdownSeconds] = useState(42 * 60 + 12);

  // Curfew Modal state
  const [showCurfewModal, setShowCurfewModal] = useState(false);
  const [curfewName, setCurfewName] = useState('');
  const [curfewHouse, setCurfewHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing'>('Creekside');
  const [curfewRoom, setCurfewRoom] = useState('Room 105 • Bed B');
  const [curfewDays, setCurfewDays] = useState('34');
  const [curfewMethod, setCurfewMethod] =
    useState<CurfewMusterEntry['method']>('Keycard QR Scan');
  const [curfewStatus, setCurfewStatus] =
    useState<CurfewMusterEntry['status']>('verified_present');
  const [curfewNotes, setCurfewNotes] = useState('');

  // UA Modal state
  const [showUaModal, setShowUaModal] = useState(false);
  const [uaName, setUaName] = useState('');
  const [uaHouse, setUaHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing'>('Creekside');
  const [uaTemp, setUaTemp] = useState('97.4');
  const [uaResult, setUaResult] = useState<UaScreenEntry['result']>('cleared_negative');
  const [uaStaff, setUaStaff] = useState('MT');
  const [uaNotes, setUaNotes] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((s) => (s > 0 ? s - 1 : 42 * 60 + 12));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const mins = String(Math.floor(countdownSeconds / 60)).padStart(2, '0');
  const secs = String(countdownSeconds % 60).padStart(2, '0');

  const checkedCount = curfewLogs.filter((c) => c.status === 'verified_present').length;
  const pendingCount = curfewLogs.filter((c) => c.status === 'pending').length;
  const passCount = curfewLogs.filter((c) => c.status === 'excused_pass').length;
  const totalCount = Math.max(1, curfewLogs.length);
  const compliancePct = Math.round(((checkedCount + passCount) / totalCount) * 100);

  const clearedUa = uaScreens.filter((u) => u.result === 'cleared_negative').length;
  const pendingUa = uaScreens.filter((u) => u.result === 'pending_specimen').length;

  const filteredCurfew = curfewLogs.filter((item) => {
    if (filter === 'checked') return item.status === 'verified_present';
    if (filter === 'pending') return item.status === 'pending' || item.status === 'excused_pass';
    if (filter === 'passes') return item.status === 'excused_pass';
    return true;
  });

  const handleSaveCurfew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!curfewName.trim()) {
      showToast('Enter a resident name for curfew muster.');
      return;
    }
    const timeLabel = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} CST`;
    logCurfewCheckIn({
      residentName: curfewName.trim(),
      house: curfewHouse,
      roomBed: curfewRoom.trim() || 'Room 101',
      cleanDays: Number(curfewDays) || 30,
      checkInTime: curfewStatus === 'verified_present' ? timeLabel : 'Pending ETA',
      method: curfewMethod,
      status: curfewStatus,
      notes: curfewNotes.trim() || 'Logged by on-duty house manager.',
    });
    setCurfewName('');
    setCurfewNotes('');
    setShowCurfewModal(false);
  };

  const handleSaveUa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uaName.trim()) {
      showToast('Enter a resident name for UA custody log.');
      return;
    }
    const tempVal = Number(uaTemp) || 97.4;
    recordUaScreen({
      residentName: uaName.trim(),
      house: uaHouse,
      panelType: '12-Panel + FEN + EtG',
      specimenTempF: tempVal,
      result: uaResult,
      staffInitials: uaStaff.trim().toUpperCase() || 'MT',
      notes:
        uaNotes.trim() ||
        (uaResult === 'presumptive_lab_sent'
          ? 'Presumptive positive sealed for Quest GC/MS lab confirmation (safe harbor protocol).'
          : 'Specimen temp verified in 90–100°F range.'),
    });
    setUaName('');
    setUaNotes('');
    setShowUaModal(false);
  };

  const dashOffset = 188.4 - (188.4 * compliancePct) / 100;

  return (
    <div className="w-full h-full bg-[#0C1421] text-[#DBE2F5] flex flex-col overflow-hidden relative">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute -top-24 -left-16 w-80 h-80 bg-[#D97746]/15 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute top-16 right-8 w-72 h-72 bg-[#38BDF8]/10 rounded-full blur-3xl" />

      {/* Top Operations Command Header */}
      <header className="px-5 py-4 bg-[#141C29]/90 border-b border-[#243044] flex flex-wrap items-center justify-between gap-3 relative z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D97746]/20 border border-[#D97746]/40 p-1 flex items-center justify-center">
            <DryGroundLogo className="w-full h-full rounded-lg" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-[#00A6E0]/20 text-[#7BD0FF] text-[10px] font-bold uppercase tracking-wider">
                Nashville Houses • Nightly Roll Call
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#00A675]/20 text-[#45DFA4] text-[10px] font-bold">
                NARR Level 3
              </span>
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight mt-0.5">
              Curfew Muster &amp; Rapid UA Screening
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowCurfewModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#222A38] hover:bg-[#2D3543] text-[#7BD0FF] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>+ Log Curfew</span>
          </button>
          <button
            type="button"
            onClick={() => setShowUaModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#D97746] hover:bg-[#C46637] text-[#1A0A00] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(217,119,70,0.3)] transition cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            <span>+ Record UA Screen</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('workspace-sync', 'push')}
            className="px-3 py-2 rounded-xl bg-[#18202D] border border-[#2D3543] hover:bg-[#222A38] text-[#45DFA4] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Sheets / Drive</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Ledger */}
      <main className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-5 relative z-10">
        {/* Operational KPI Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {/* Muster Ring */}
          <div className="bg-[#141C29] border border-[#243044] rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#A38C82]">
                Muster Progress
              </p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-mono text-3xl font-bold text-white">
                  {checkedCount + passCount}
                </span>
                <span className="font-mono text-sm text-[#94A3B8]">/{curfewLogs.length}</span>
              </div>
              <p className="text-[11px] text-[#45DFA4] font-semibold mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {checkedCount} Present • {passCount} Pass
              </p>
            </div>
            <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="none"
                  stroke="#2D3543"
                  strokeWidth="6"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="30"
                  fill="none"
                  stroke="#45DFA4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="188.4"
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="absolute font-mono text-xs font-bold text-white">
                {compliancePct}%
              </span>
            </div>
          </div>

          {/* Curfew Countdown */}
          <div className="bg-[#141C29] border border-[#243044] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#A38C82]">
                Weekday Curfew
              </p>
              <span className="px-2 py-0.5 rounded-full bg-[#222A38] text-[#7BD0FF] text-[10px] font-bold">
                10:00 PM CST
              </span>
            </div>
            <div className="flex items-baseline gap-2 my-1.5">
              <span className="font-mono text-3xl font-bold text-[#FFB694]">
                {mins}:{secs}
              </span>
              <span className="text-[11px] text-[#94A3B8]">remaining</span>
            </div>
            <p className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FFB694]" />
              {passCount} Approved Overtime Grace Pass
            </p>
          </div>

          {/* Random UA Protocol */}
          <div className="bg-[#141C29] border border-[#243044] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#A38C82]">
                Random UA Protocol
              </p>
              <span className="px-2 py-0.5 rounded-full bg-[#00A675]/20 text-[#45DFA4] text-[10px] font-bold">
                {uaScreens.length} Logged
              </span>
            </div>
            <div className="flex items-center gap-4 my-1.5">
              <div>
                <p className="font-mono text-2xl font-bold text-[#45DFA4]">{clearedUa}</p>
                <p className="text-[10px] text-[#94A3B8]">Cleared (-ve)</p>
              </div>
              <div className="h-7 w-px bg-[#2D3543]" />
              <div>
                <p className="font-mono text-2xl font-bold text-[#7BD0FF]">{pendingUa}</p>
                <p className="text-[10px] text-[#94A3B8]">Pending Cup</p>
              </div>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#2D3543] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#45DFA4]"
                style={{
                  width: `${Math.round((clearedUa / Math.max(1, uaScreens.length)) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Chain of Custody & Workspace Export */}
          <div className="bg-[#141C29] border border-[#243044] rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#A38C82]">
                Custody &amp; Archive
              </p>
              <ShieldCheck className="w-4 h-4 text-[#7BD0FF]" />
            </div>
            <p className="text-xs font-bold text-white mt-1">
              Dual-Witness Custody Active
            </p>
            <p className="text-[11px] text-[#94A3B8]">
              Lead Manager: Marcus Thorne (ID #882)
            </p>
            <button
              type="button"
              onClick={() => navigate('workspace-sync', 'push')}
              className="mt-2 w-full py-1.5 px-3 rounded-xl bg-[#222A38] hover:bg-[#2D3543] text-[#45DFA4] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5" />
              Archive NARR Packet to Drive
            </button>
          </div>
        </section>

        {/* Nightly Curfew Muster Ledger */}
        <section className="bg-[#141C29] border border-[#243044] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 bg-[#18202D] border-b border-[#243044] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Nightly Curfew Muster Ledger</h2>
              <p className="text-[11px] text-[#94A3B8]">
                Creekside, Whitaker &amp; Benzing Houses • Real-time arrival verification
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'all', label: `All (${curfewLogs.length})` },
                  { id: 'checked', label: `Checked In (${checkedCount})` },
                  { id: 'pending', label: `Pending (${pendingCount + passCount})` },
                  { id: 'passes', label: `Passes (${passCount})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    filter === pill.id
                      ? 'bg-[#D97746] text-[#1A0A00]'
                      : 'bg-[#222A38] text-[#DBE2F5] hover:bg-[#2D3543]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#1A2436]/60 text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  <th className="py-3 px-4">Resident &amp; Bed</th>
                  <th className="py-3 px-4">Clean Time</th>
                  <th className="py-3 px-4">Check-In</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#243044]">
                {filteredCurfew.map((row) => (
                  <tr key={row.id} className="hover:bg-[#18202D]/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#222A38] border border-[#38BDF8]/30 text-[#7BD0FF] font-bold text-xs flex items-center justify-center shrink-0">
                          {row.initials}
                        </span>
                        <div>
                          <p className="font-bold text-white">{row.residentName}</p>
                          <p className="text-[11px] text-[#94A3B8]">
                            {row.house} • {row.roomBed}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#45DFA4]">
                      {row.cleanDays}d
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-white">{row.checkInTime}</p>
                      {row.notes && (
                        <p className="text-[10px] text-[#94A3B8] max-w-[190px] truncate">
                          {row.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[#CBD5E1]">{row.method}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.status === 'verified_present' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#00A675]/20 text-[#45DFA4] text-[10px] font-bold whitespace-nowrap">
                          On-Time Present
                        </span>
                      ) : row.status === 'excused_pass' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D97746]/20 text-[#FFB694] text-[10px] font-bold whitespace-nowrap">
                          Excused Pass
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold whitespace-nowrap">
                          Pending Arrival
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {row.status === 'verified_present' ? (
                        <span className="text-[11px] text-[#94A3B8]">
                          Verified ({row.verifiedBy || 'MT'})
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => verifyCurfewEntry(row.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#00A6E0]/20 hover:bg-[#00A6E0]/35 text-[#7BD0FF] text-[11px] font-bold whitespace-nowrap transition cursor-pointer"
                        >
                          Verify Present
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 12-Panel Rapid UA Screening Ledger */}
        <section className="bg-[#141C29] border border-[#243044] rounded-2xl overflow-hidden shadow-lg">
          <div className="p-4 bg-[#18202D] border-b border-[#243044] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">12-Panel Rapid UA Custody Log</h2>
              <p className="text-[11px] text-[#94A3B8]">
                12-Panel + FEN + EtG • Temp Verification 90°–100°F • Quest GC/MS Safe Harbor
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUaModal(true)}
              className="px-3 py-1.5 rounded-xl bg-[#222A38] hover:bg-[#2D3543] text-[#FFB694] text-xs font-bold inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Screen
            </button>
          </div>

          <div className="divide-y divide-[#243044]">
            {uaScreens.map((screen) => {
              const tempOk = screen.specimenTempF >= 90 && screen.specimenTempF <= 100;
              return (
                <div
                  key={screen.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#18202D]/60 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-[#222A38] text-[#FFB694] font-bold text-xs flex items-center justify-center shrink-0">
                      {screen.initials}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {screen.residentName}{' '}
                        <span className="font-normal text-[#94A3B8]">
                          • {screen.house} • {screen.panelType}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#94A3B8] mt-0.5">{screen.notes}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    <span
                      className={`px-2 py-1 rounded-lg font-mono text-[11px] font-bold ${
                        tempOk
                          ? 'bg-[#222A38] text-[#7BD0FF]'
                          : 'bg-red-900/50 text-red-300'
                      }`}
                    >
                      {screen.specimenTempF.toFixed(1)}°F
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        screen.result === 'cleared_negative'
                          ? 'bg-[#00A675]/20 text-[#45DFA4]'
                          : screen.result === 'presumptive_lab_sent'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-[#00A6E0]/20 text-[#7BD0FF]'
                      }`}
                    >
                      {screen.result === 'cleared_negative'
                        ? 'Cleared Negative'
                        : screen.result === 'presumptive_lab_sent'
                          ? 'Sent to Quest GC/MS'
                          : screen.result === 'lab_confirmed'
                            ? 'Lab Confirmed'
                            : 'Pending Specimen'}
                    </span>
                    <span className="text-[10px] text-[#94A3B8] font-mono">
                      {screen.loggedAt} • {screen.staffInitials}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Log Curfew Check-In Modal */}
      {showCurfewModal && (
        <div
          className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowCurfewModal(false)}
        >
          <form
            onSubmit={handleSaveCurfew}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#141C29] border border-[#2D3543] rounded-3xl p-5 shadow-2xl space-y-3 text-white"
          >
            <h3 className="text-base font-bold">Log Curfew Muster Check-In</h3>
            <input
              type="text"
              value={curfewName}
              onChange={(e) => setCurfewName(e.target.value)}
              placeholder="Resident full name"
              className="w-full rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs text-white placeholder-slate-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={curfewHouse}
                onChange={(e) =>
                  setCurfewHouse(e.target.value as 'Creekside' | 'Whitaker' | 'Benzing')
                }
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              >
                <option value="Creekside">Creekside</option>
                <option value="Whitaker">Whitaker</option>
                <option value="Benzing">Benzing</option>
              </select>
              <input
                type="text"
                value={curfewRoom}
                onChange={(e) => setCurfewRoom(e.target.value)}
                placeholder="Room / Bed"
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={curfewMethod}
                onChange={(e) =>
                  setCurfewMethod(e.target.value as CurfewMusterEntry['method'])
                }
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              >
                <option value="Keycard QR Scan">Keycard QR Scan</option>
                <option value="Manager Visual">Manager Visual</option>
                <option value="Geo-Fence ETA Ping">Geo-Fence ETA Ping</option>
                <option value="Approved Pass">Approved Pass</option>
              </select>
              <select
                value={curfewStatus}
                onChange={(e) =>
                  setCurfewStatus(e.target.value as CurfewMusterEntry['status'])
                }
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              >
                <option value="verified_present">Verified Present</option>
                <option value="excused_pass">Excused Pass</option>
                <option value="pending">Pending ETA</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={curfewDays}
                onChange={(e) => setCurfewDays(e.target.value)}
                placeholder="Clean days"
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={curfewNotes}
                onChange={(e) => setCurfewNotes(e.target.value)}
                placeholder="Shift or pass note..."
                className="col-span-2 rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCurfewModal(false)}
                className="px-4 py-2 rounded-xl bg-[#222A38] text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#00A6E0] text-slate-950 text-xs font-bold cursor-pointer"
              >
                Save Check-In
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Record UA Screen Modal */}
      {showUaModal && (
        <div
          className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowUaModal(false)}
        >
          <form
            onSubmit={handleSaveUa}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#141C29] border border-[#2D3543] rounded-3xl p-5 shadow-2xl space-y-3 text-white"
          >
            <h3 className="text-base font-bold">Record 12-Panel Rapid UA Result</h3>
            <input
              type="text"
              value={uaName}
              onChange={(e) => setUaName(e.target.value)}
              placeholder="Resident full name"
              className="w-full rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs text-white placeholder-slate-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={uaHouse}
                onChange={(e) =>
                  setUaHouse(e.target.value as 'Creekside' | 'Whitaker' | 'Benzing')
                }
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              >
                <option value="Creekside">Creekside</option>
                <option value="Whitaker">Whitaker</option>
                <option value="Benzing">Benzing</option>
              </select>
              <input
                type="number"
                step="0.1"
                value={uaTemp}
                onChange={(e) => setUaTemp(e.target.value)}
                placeholder="Temp °F (90-100)"
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={uaResult}
                onChange={(e) => setUaResult(e.target.value as UaScreenEntry['result'])}
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              >
                <option value="cleared_negative">Cleared Negative (-ve)</option>
                <option value="pending_specimen">Pending Specimen</option>
                <option value="presumptive_lab_sent">Presumptive → Quest GC/MS</option>
              </select>
              <input
                type="text"
                value={uaStaff}
                onChange={(e) => setUaStaff(e.target.value)}
                placeholder="Staff Initials (MT)"
                className="rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs"
              />
            </div>
            <textarea
              rows={2}
              value={uaNotes}
              onChange={(e) => setUaNotes(e.target.value)}
              placeholder="Chain of custody notes..."
              className="w-full rounded-xl bg-[#0C1421] border border-[#2D3543] px-3 py-2 text-xs resize-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowUaModal(false)}
                className="px-4 py-2 rounded-xl bg-[#222A38] text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#D97746] text-[#1A0A00] text-xs font-extrabold cursor-pointer"
              >
                Anchor Custody Result
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
