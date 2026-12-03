import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  DatabaseZap,
  Lock,
  Megaphone,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DRY_GROUND_HOUSES } from '../data/nashvilleHandbookData';
import { computeFinancialReportSummary } from '../utils/operationsLogic';

type HouseFilter = 'All 3 Homes' | 'Creekside' | 'Whitaker' | 'Benzing';

export const AdminDashboard: React.FC = () => {
  const {
    activeRole,
    navigate,
    openWorkspaceTab,
    residents,
    transactions,
    addResidentIntake,
    residentRequests,
    updateRequestStatus,
    announcements,
    publishAnnouncement,
    showToast,
  } = useApp();
  const { user, apiFetch } = useAuth();

  const [houseFilter, setHouseFilter] = useState<HouseFilter>('All 3 Homes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showIntakeModal, setShowIntakeModal] = useState(false);
  const [annHouse, setAnnHouse] = useState('All Houses');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [newIntakeName, setNewIntakeName] = useState('');
  const [newIntakeHouse, setNewIntakeHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing'>(
    'Creekside'
  );
  const [newIntakeVenmo, setNewIntakeVenmo] = useState('');
  const [newIntakePhone, setNewIntakePhone] = useState('');

  const [cloudMetrics, setCloudMetrics] = useState<{
    residentsCount: number;
    checkInsCount: number;
    openRequestsCount: number;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{
      metrics?: { residentsCount: number; checkInsCount: number; openRequestsCount: number };
    }>('/api/admin/overview')
      .then((data) => {
        if (active && data?.metrics) {
          setCloudMetrics(data.metrics);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, apiFetch]);

  const financialSummary = useMemo(
    () => computeFinancialReportSummary(residents, transactions),
    [residents, transactions]
  );

  const filteredResidents = residents.filter((r) => {
    const matchesHouse = houseFilter === 'All 3 Homes' || r.house === houseFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.initials.toLowerCase().includes(q) ||
      r.house.toLowerCase().includes(q) ||
      r.venmoHandle.toLowerCase().includes(q);
    return matchesHouse && matchesSearch;
  });

  const filteredRequests = residentRequests.filter(
    (req) => houseFilter === 'All 3 Homes' || req.house === houseFilter
  );
  const openRequests = filteredRequests.filter((r) => r.status !== 'resolved');
  const pendingIntakes = filteredResidents.filter((r) => !r.rulesSigned || r.status === 'Intake');
  const selectedResident = residents.find((r) => r.id === selectedResidentId) ?? null;

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) {
      showToast('Enter both an announcement title and message.');
      return;
    }
    publishAnnouncement(annHouse, annTitle, annBody);
    setAnnTitle('');
    setAnnBody('');
    setShowAnnouncementModal(false);
  };

  const handleAddIntake = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIntakeName.trim()) return;
    addResidentIntake({
      name: newIntakeName,
      house: newIntakeHouse,
      venmoHandle: newIntakeVenmo,
      phone: newIntakePhone,
    });
    setNewIntakeName('');
    setNewIntakeVenmo('');
    setNewIntakePhone('');
    setShowIntakeModal(false);
  };

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden relative"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      {/* Top Filter & Quick Action Bar */}
      <header
        className="px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3 shrink-0"
        style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
      >
        <div>
          <p
            className="text-[11px] font-bold uppercase tracking-wider"
            style={{ color: 'var(--dg-text-muted)' }}
          >
            {activeRole === 'admin' ? 'Administrator • Executive Overview' : 'House Manager • Daily Operations'}
          </p>
          <h1 className="font-newsreader text-2xl font-semibold leading-tight">
            House Overview &amp; Live Roster
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter by house"
            value={houseFilter}
            onChange={(e) => setHouseFilter(e.target.value as HouseFilter)}
            className="rounded-xl border px-3 py-2 text-xs font-semibold shadow-xs focus:outline-none"
            style={{
              backgroundColor: 'var(--dg-surface-muted)',
              borderColor: 'var(--dg-border)',
              color: 'var(--dg-text)',
            }}
          >
            <option value="All 3 Homes">All 3 Homes ({DRY_GROUND_HOUSES.length})</option>
            <option value="Creekside">Creekside Dr (37211)</option>
            <option value="Whitaker">Whitaker Dr (37211)</option>
            <option value="Benzing">Benzing Rd (Antioch)</option>
          </select>

          <button
            type="button"
            onClick={() => openWorkspaceTab('intake-forms')}
            className="px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--dg-surface)',
              borderColor: 'var(--dg-border)',
            }}
          >
            <DatabaseZap className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>Sync Google Forms</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('reports-finance', 'none')}
            className="px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Finances &amp; Venmo</span>
          </button>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-5">
        {/* KPI Summary Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-[24px] p-4 sm:p-5 dg-card">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Active Residents
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1">
              {filteredResidents.length}
            </p>
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5">
              {financialSummary.googleFormsCount} from Google Forms
            </p>
          </div>

          <div className="rounded-[24px] p-4 sm:p-5 dg-card">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Pending Intakes
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1 text-amber-700 dark:text-amber-400">
              {pendingIntakes.length}
            </p>
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--dg-text-muted)' }}>
              Awaiting handbook or move-in
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('reports-finance', 'none')}
            className="text-left rounded-[24px] p-4 sm:p-5 dg-card dg-tactile cursor-pointer"
          >
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Collected vs Due
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1 text-emerald-700 dark:text-emerald-400">
              ${financialSummary.totalCollected.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 mt-1.5 tabular-nums">
              ${financialSummary.totalOutstanding.toLocaleString()} outstanding →
            </p>
          </button>

          <div className="rounded-[24px] p-4 sm:p-5 dg-card">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Open Requests
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1">
              {openRequests.length}
            </p>
            <p className="text-[11px] mt-1.5" style={{ color: 'var(--dg-text-muted)' }}>
              {12 + (cloudMetrics?.checkInsCount ?? 0)} weekly check-ins logged
            </p>
          </div>
        </section>

        {/* Privacy Guarantee Banner */}
        <div
          className="rounded-2xl px-4 py-2.5 border flex items-center gap-2 text-[11px]"
          style={{
            backgroundColor: 'var(--dg-surface)',
            borderColor: 'var(--dg-border)',
            color: 'var(--dg-text-muted)',
          }}
        >
          <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            <strong style={{ color: 'var(--dg-text)' }}>Resident Privacy Enforced:</strong> Private
            evening journals and AI Recovery Coach chats are strictly excluded from staff dashboards
            and aggregate metrics.
          </span>
        </div>

        {/* Residents Table + Needs Attention Queue */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* Residents Roster */}
          <div className="xl:col-span-2 rounded-[26px] p-4 sm:p-5 dg-card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold">
                  Residents Roster ({filteredResidents.length})
                </h2>
                <p className="text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                  Tap any resident to drill down into intake details, compliance &amp; rent.
                </p>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-xl border px-3 py-2 w-full sm:w-56"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search residents or Venmo..."
                  className="bg-transparent text-xs focus:outline-none w-full"
                />
              </div>
            </div>

            {/* Mobile Touch Rows (< md) */}
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--dg-border)' }}>
              {filteredResidents.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setSelectedResidentId(res.id)}
                  className="w-full min-h-[60px] py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--dg-accent-soft)' }}
                    >
                      {res.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{res.name}</p>
                      <p className="text-[11px] truncate" style={{ color: 'var(--dg-text-muted)' }}>
                        {res.house} · {res.meetingsThisWeek}/{res.meetingsRequired} mtgs ·{' '}
                        {res.source === 'google_forms' ? 'Google Forms' : 'In-App'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`text-xs font-bold tabular-nums ${
                        res.balanceDue > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      ${res.balanceDue}
                    </p>
                    <p className="text-[10px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
                      {res.status}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Tablet & Desktop Table (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr
                    className="border-b text-[11px]"
                    style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}
                  >
                    <th className="py-2 pr-2 font-semibold">Resident</th>
                    <th className="py-2 pr-2 font-semibold">House</th>
                    <th className="py-2 pr-2 font-semibold">Source</th>
                    <th className="py-2 pr-2 font-semibold">Meetings</th>
                    <th className="py-2 pr-2 font-semibold">Balance</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dg-border)]">
                  {filteredResidents.map((res) => (
                    <tr
                      key={res.id}
                      onClick={() => setSelectedResidentId(res.id)}
                      className="cursor-pointer hover:opacity-90"
                    >
                      <td className="py-2.5 pr-2 font-semibold flex items-center gap-2">
                        <span
                          className="w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--dg-accent-soft)' }}
                        >
                          {res.initials}
                        </span>
                        <span className="truncate">{res.name}</span>
                      </td>
                      <td className="py-2.5 pr-2" style={{ color: 'var(--dg-text-muted)' }}>
                        {res.house}
                      </td>
                      <td className="py-2.5 pr-2 text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                        {res.source === 'google_forms' ? 'Google Forms' : 'In-App'}
                      </td>
                      <td className="py-2.5 pr-2 font-semibold tabular-nums">
                        {res.meetingsThisWeek} / {res.meetingsRequired}
                      </td>
                      <td className="py-2.5 pr-2 font-bold tabular-nums">
                        <span
                          className={
                            res.balanceDue > 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }
                        >
                          ${res.balanceDue}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`text-[11px] font-bold ${
                            res.status === 'Active'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {res.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Needs Attention Queue */}
          <div
            className="rounded-2xl p-4 border shadow-xs space-y-3"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Needs Attention</span>
              </h2>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold tabular-nums">
                {openRequests.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {openRequests.length === 0 ? (
                <p className="text-xs py-4 text-center" style={{ color: 'var(--dg-text-muted)' }}>
                  All resident requests and intakes are caught up.
                </p>
              ) : (
                openRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl p-3 border space-y-2"
                    style={{
                      backgroundColor: 'var(--dg-surface-muted)',
                      borderColor: 'var(--dg-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                        {req.house} • {req.category}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--dg-text-muted)' }}>
                        {req.createdAt}
                      </span>
                    </div>
                    <p className="text-xs font-bold leading-snug">{req.subject}</p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'in_review')}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-900 dark:text-amber-200 text-[10px] font-bold transition cursor-pointer"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRequestStatus(req.id, 'resolved')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 text-[10px] font-bold transition cursor-pointer"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Intake Workflow + Quick Actions */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div
            className="xl:col-span-2 rounded-2xl p-4 border shadow-xs space-y-3"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Connected Google Forms Intake Workflow</h2>
              <button
                type="button"
                onClick={() => openWorkspaceTab('intake-forms')}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                Open Google Forms Sync →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div
                className="rounded-xl p-3 border space-y-1"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">1. Google Form Intake</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                  Applicants submit legal name, house choice, clean date &amp; emergency contact.
                </p>
              </div>
              <div
                className="rounded-xl p-3 border space-y-1"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">2. Auto-Roster &amp; Billing</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                  Sync creates resident profile, assigns house bed &amp; opens $350 move-in ledger.
                </p>
              </div>
              <div
                className="rounded-xl p-3 border space-y-1"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">3. Venmo &amp; Alerts</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                  Track Venmo payments &amp; send instant receipts or reminders via Push, SMS &amp;
                  Gmail.
                </p>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl p-4 border shadow-xs space-y-2.5 flex flex-col justify-between"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold">Quick Actions</h2>
              <button
                type="button"
                onClick={() => setShowIntakeModal(true)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                <Plus className="w-4 h-4" />
                <span>Add Manual Intake</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(true)}
                className="w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                }}
              >
                <Megaphone className="w-4 h-4" />
                <span>Send House Announcement</span>
              </button>
            </div>

            {announcements[0] && (
              <div
                className="pt-2 border-t text-[11px]"
                style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}
              >
                <p className="font-bold truncate" style={{ color: 'var(--dg-text)' }}>
                  Latest: {announcements[0].title}
                </p>
                <p className="truncate">
                  {announcements[0].house} • {announcements[0].createdAt}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Resident Drill-Down Drawer */}
      {selectedResident && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedResidentId(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full overflow-y-auto p-6 border-l space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div
              className="flex items-start justify-between gap-2 pb-3 border-b"
              style={{ borderColor: 'var(--dg-border)' }}
            >
              <div>
                <h3 className="font-newsreader text-xl font-semibold">{selectedResident.name}</h3>
                <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                  {selectedResident.house} House • {selectedResident.bedNumber}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close resident profile"
                onClick={() => setSelectedResidentId(null)}
                className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p><strong>Intake Source:</strong> {selectedResident.source === 'google_forms' ? 'Google Forms API' : 'In-App'}</p>
              <p><strong>Clean Date:</strong> {selectedResident.cleanDate} ({selectedResident.fellowship})</p>
              <p><strong>Venmo Handle:</strong> <span className="font-mono">{selectedResident.venmoHandle}</span></p>
              <p><strong>Balance Due:</strong> <span className="font-bold tabular-nums">${selectedResident.balanceDue}</span></p>
              <p><strong>Phone:</strong> {selectedResident.phone}</p>
              <p><strong>Emergency Contact:</strong> {selectedResident.emergencyContact}</p>
              <p><strong>Re-Entry / Employment:</strong> {selectedResident.employmentNotes}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedResidentId(null);
                navigate('reports-finance', 'none');
              }}
              className="w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
              style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
            >
              Open in Financials &amp; Venmo Ledger
            </button>
          </aside>
        </div>
      )}

      {/* Send Announcement Modal */}
      {showAnnouncementModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAnnouncementModal(false)}
        >
          <form
            onSubmit={handlePublishAnnouncement}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-5 shadow-xl space-y-3"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <h3 className="font-newsreader text-lg font-semibold">Send House Announcement</h3>
            <select
              value={annHouse}
              onChange={(e) => setAnnHouse(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
                color: 'var(--dg-text)',
              }}
            >
              <option value="All Houses">All 3 Houses</option>
              <option value="Creekside">Creekside House</option>
              <option value="Whitaker">Whitaker House</option>
              <option value="Benzing">Benzing House</option>
            </select>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full rounded-xl border px-3 py-2 text-xs"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
                color: 'var(--dg-text)',
              }}
            />
            <textarea
              rows={3}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Message for residents..."
              className="w-full rounded-xl border px-3 py-2 text-xs resize-none"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
                color: 'var(--dg-text)',
              }}
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Publish Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Intake Modal */}
      {showIntakeModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowIntakeModal(false)}
        >
          <form
            onSubmit={handleAddIntake}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-5 shadow-xl space-y-3"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <h3 className="font-newsreader text-lg font-semibold">Start New Resident Intake</h3>
            <input
              type="text"
              value={newIntakeName}
              onChange={(e) => setNewIntakeName(e.target.value)}
              placeholder="Resident full name"
              className="w-full rounded-xl border px-3 py-2 text-xs"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
                color: 'var(--dg-text)',
              }}
            />
            <select
              value={newIntakeHouse}
              onChange={(e) =>
                setNewIntakeHouse(e.target.value as 'Creekside' | 'Whitaker' | 'Benzing')
              }
              className="w-full rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--dg-surface-muted)',
                borderColor: 'var(--dg-border)',
                color: 'var(--dg-text)',
              }}
            >
              <option value="Creekside">Creekside House (3913 Creekside Dr)</option>
              <option value="Whitaker">Whitaker House (5169 Whitaker Dr)</option>
              <option value="Benzing">Benzing House (83 Benzing Rd)</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newIntakeVenmo}
                onChange={(e) => setNewIntakeVenmo(e.target.value)}
                placeholder="@venmo-handle"
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                  color: 'var(--dg-text)',
                }}
              />
              <input
                type="text"
                value={newIntakePhone}
                onChange={(e) => setNewIntakePhone(e.target.value)}
                placeholder="(615) 555-0100"
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                  color: 'var(--dg-text)',
                }}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowIntakeModal(false)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Create Intake &amp; $350 Invoice
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
