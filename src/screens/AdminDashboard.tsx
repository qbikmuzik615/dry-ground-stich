import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Home,
  Lock,
  Megaphone,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DryGroundLogo } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ADMIN_DEMO_RESIDENTS, DRY_GROUND_HOUSES } from '../data/nashvilleHandbookData';

type HouseFilter = 'All 3 Homes' | 'Creekside' | 'Whitaker' | 'Benzing';

export const AdminDashboard: React.FC = () => {
  const {
    navigate,
    residentRequests,
    updateRequestStatus,
    announcements,
    publishAnnouncement,
    showToast,
  } = useApp();
  const { user, apiFetch } = useAuth();

  const [houseFilter, setHouseFilter] = useState<HouseFilter>('All 3 Homes');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showIntakeModal, setShowIntakeModal] = useState(false);
  const [annHouse, setAnnHouse] = useState('All Houses');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [newIntakeName, setNewIntakeName] = useState('');
  const [newIntakeHouse, setNewIntakeHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing'>('Creekside');

  const [roster, setRoster] = useState(ADMIN_DEMO_RESIDENTS);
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

  const filteredResidents = roster.filter((r) => {
    const matchesHouse = houseFilter === 'All 3 Homes' || r.house === houseFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.initials.toLowerCase().includes(q) ||
      r.house.toLowerCase().includes(q);
    return matchesHouse && matchesSearch;
  });

  const filteredRequests = residentRequests.filter(
    (req) => houseFilter === 'All 3 Homes' || req.house === houseFilter
  );
  const openRequests = filteredRequests.filter((r) => r.status !== 'resolved');
  const pendingIntakes = filteredResidents.filter((r) => !r.rulesSigned || r.status === 'Intake');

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
    const parts = newIntakeName.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => `${p[0]?.toUpperCase() ?? ''}.`)
      .join('');
    setRoster((prev) => [
      {
        id: `r-${Date.now()}`,
        initials: initials || 'N.R.',
        name: newIntakeName.trim(),
        house: newIntakeHouse,
        cleanDate: 'Pending ID',
        meetingsWeek: '0 / 5',
        status: 'Intake',
        rulesSigned: false,
      },
      ...prev,
    ]);
    showToast(`Started intake record for ${newIntakeName.trim()} (${newIntakeHouse})`);
    setNewIntakeName('');
    setShowIntakeModal(false);
  };

  return (
    <div className="w-full h-full bg-[#F6F3EC] text-slate-900 flex overflow-hidden relative">
      {/* Left Haven Admin Sidebar (visible on md+ screens) */}
      <aside className="hidden md:flex w-56 shrink-0 bg-[#102E24] text-emerald-50 flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 p-1 flex items-center justify-center">
              <DryGroundLogo className="w-full h-full rounded-lg" />
            </div>
            <div>
              <p className="font-newsreader text-base font-semibold leading-tight text-white">
                dry ground
              </p>
              <p className="text-[9px] uppercase tracking-widest text-emerald-300/80">
                Recovery Housing • Nashville
              </p>
            </div>
          </div>

          <nav className="space-y-1 text-xs font-semibold">
            <div className="px-3 py-2.5 rounded-xl bg-[#EEF3EF] text-[#102E24] flex items-center gap-2.5">
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('intake-rules', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-2.5 transition"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Intake &amp; Rules</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('meetings-finder', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-2.5 transition"
            >
              <Users className="w-4 h-4" />
              <span>Meetings &amp; Map</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('requests-feedback', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center justify-between transition"
            >
              <span className="flex items-center gap-2.5">
                <Bell className="w-4 h-4" />
                <span>Requests</span>
              </span>
              {openRequests.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-[#102E24] text-[10px] font-bold">
                  {openRequests.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('resources-guide', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-2.5 transition cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Handbook &amp; Docs</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('curfew-ua-ops', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-2.5 transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Curfew &amp; UA Ops</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('workspace-sync', 'push')}
              className="w-full text-left px-3 py-2.5 rounded-xl text-emerald-100/80 hover:bg-white/10 flex items-center gap-2.5 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Drive &amp; Sheets Sync</span>
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-white/10 text-[11px] text-emerald-200/80 space-y-1">
          <p className="font-semibold text-white">Dry Ground Housing</p>
          <p>Creekside • Whitaker • Benzing</p>
          <button
            type="button"
            onClick={() => navigate('approach-1-home', 'push_back')}
            className="mt-2 inline-block text-emerald-300 underline font-semibold"
          >
            Switch to Resident View
          </button>
        </div>
      </aside>

      {/* Main Haven Overview Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="px-5 py-4 border-b border-stone-200/80 bg-[#F6F3EC] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3D6857]">
              Administrator • House Operations
            </p>
            <h1 className="font-newsreader text-2xl font-medium text-[#102E24] leading-tight">
              House overview
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Filter by house"
              value={houseFilter}
              onChange={(e) => setHouseFilter(e.target.value as HouseFilter)}
              className="rounded-xl bg-white border border-stone-200 px-3 py-2 text-xs font-semibold text-[#102E24] shadow-sm focus:outline-none focus:border-[#102E24]"
            >
              <option value="All 3 Homes">All 3 Homes ({DRY_GROUND_HOUSES.length})</option>
              <option value="Creekside">Creekside Dr (37211)</option>
              <option value="Whitaker">Whitaker Dr (37211)</option>
              <option value="Benzing">Benzing Rd (Antioch)</option>
            </select>

            <button
              type="button"
              onClick={() => navigate('approach-1-home', 'push_back')}
              className="md:hidden px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-[#102E24]"
            >
              Resident App
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-5">
          {/* KPI Summary Row */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#EAF0EB] rounded-2xl p-4 border border-[#D8E5DB]">
              <p className="text-xs font-semibold text-[#2E5443]">Residents</p>
              <p className="font-newsreader text-3xl font-semibold text-[#102E24] mt-1">
                {houseFilter === 'All 3 Homes'
                  ? Math.max(18, cloudMetrics?.residentsCount ?? 0)
                  : filteredResidents.length}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700 mt-1">+2 this week</p>
            </div>
            <div className="bg-[#F6EAE2] rounded-2xl p-4 border border-[#EAD5C8]">
              <p className="text-xs font-semibold text-[#8A4E33]">Pending intakes</p>
              <p className="font-newsreader text-3xl font-semibold text-[#102E24] mt-1">
                {pendingIntakes.length}
              </p>
              <p className="text-[11px] font-semibold text-[#8A4E33] mt-1">Needs review</p>
            </div>
            <div className="bg-[#EAF0EB] rounded-2xl p-4 border border-[#D8E5DB]">
              <p className="text-xs font-semibold text-[#2E5443]">Weekly check-ins</p>
              <p className="font-newsreader text-3xl font-semibold text-[#102E24] mt-1">
                {12 + (cloudMetrics?.checkInsCount ?? 0)}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700 mt-1">100% on time</p>
            </div>
            <div className="bg-[#EEEBF4] rounded-2xl p-4 border border-[#DDD7EA]">
              <p className="text-xs font-semibold text-[#4E3D75]">Open requests</p>
              <p className="font-newsreader text-3xl font-semibold text-[#102E24] mt-1">
                {openRequests.length}
              </p>
              <p className="text-[11px] font-semibold text-[#4E3D75] mt-1">Triage queue</p>
            </div>
          </section>

          {/* Privacy Guarantee Banner */}
          <div className="bg-white rounded-2xl px-4 py-2.5 border border-stone-200/80 flex items-center gap-2 text-[11px] text-stone-600">
            <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              <strong>Resident Privacy Enforced:</strong> Private evening journals and AI Recovery
              Coach chats are strictly excluded from staff dashboards and aggregate metrics.
            </span>
          </div>

          {/* Residents Table + Needs Attention Queue */}
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* Residents Table */}
            <div className="xl:col-span-2 bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#102E24]">
                  Residents ({filteredResidents.length})
                </h2>
                <div className="flex items-center gap-1.5 bg-stone-100 rounded-xl px-2.5 py-1.5 w-full sm:w-52">
                  <Search className="w-3.5 h-3.5 text-stone-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search residents..."
                    className="bg-transparent text-xs text-slate-900 placeholder-stone-400 focus:outline-none w-full"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 text-[11px] text-stone-500">
                      <th className="py-2 font-semibold">Resident</th>
                      <th className="py-2 font-semibold">House</th>
                      <th className="py-2 font-semibold">Clean Date</th>
                      <th className="py-2 font-semibold">Meetings</th>
                      <th className="py-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredResidents.map((res) => (
                      <tr key={res.id} className="hover:bg-stone-50/80">
                        <td className="py-2.5 font-semibold text-[#102E24] flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-[#EAF0EB] text-[#102E24] text-[10px] font-bold flex items-center justify-center shrink-0">
                            {res.initials}
                          </span>
                          <span>{res.name}</span>
                        </td>
                        <td className="py-2.5 text-stone-600">{res.house}</td>
                        <td className="py-2.5 text-stone-600">{res.cleanDate}</td>
                        <td className="py-2.5 font-semibold text-[#244238]">{res.meetingsWeek}</td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              res.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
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

            {/* Needs Attention */}
            <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Needs attention</span>
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  {openRequests.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {openRequests.length === 0 ? (
                  <p className="text-xs text-stone-500 py-4 text-center">
                    All resident requests and intakes are caught up.
                  </p>
                ) : (
                  openRequests.slice(0, 4).map((req) => (
                    <div
                      key={req.id}
                      className="rounded-2xl p-3 bg-[#FAF8F4] border border-stone-200/80 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold uppercase text-amber-800">
                          {req.house} • {req.category}
                        </span>
                        <span className="text-[10px] text-stone-400">{req.createdAt}</span>
                      </div>
                      <p className="text-xs font-bold text-[#102E24] leading-snug">{req.subject}</p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'in_review')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold transition"
                        >
                          In Review
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(req.id, 'resolved')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[10px] font-bold transition"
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
            <div className="xl:col-span-2 bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#102E24]">Intake workflow</h2>
                <button
                  type="button"
                  onClick={() => navigate('intake-rules', 'push')}
                  className="text-xs font-semibold text-[#2E5443] hover:underline"
                >
                  Open handbook signing →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl p-3 bg-[#FAF8F4] border border-stone-200/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102E24]">1. Verify ID</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Confirm government ID, emergency contact, and residency letter.
                  </p>
                </div>
                <div className="rounded-2xl p-3 bg-[#FAF8F4] border border-stone-200/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102E24]">2. Signed Handbook</span>
                    <span className="w-4 h-4 rounded-full border-2 border-stone-300" />
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Review house rules, curfew, weekly $200–$225 rent, and agreement.
                  </p>
                </div>
                <div className="rounded-2xl p-3 bg-[#FAF8F4] border border-stone-200/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102E24]">3. Archive Record</span>
                    <span className="w-4 h-4 rounded-full border-2 border-stone-300" />
                  </div>
                  <p className="text-[11px] text-stone-600">
                    Combine ID &amp; signed agreement into resident compliance file.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <h2 className="text-sm font-bold text-[#102E24]">Quick actions</h2>
                <button
                  type="button"
                  onClick={() => setShowIntakeModal(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#102E24] hover:bg-[#1A4335] text-white text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>New intake</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAnnouncementModal(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#EAF0EB] hover:bg-[#DCE7DE] text-[#102E24] text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Send announcement</span>
                </button>
              </div>

              {announcements[0] && (
                <div className="pt-2 border-t border-stone-100 text-[11px] text-stone-600">
                  <p className="font-bold text-[#102E24] truncate">
                    Latest: {announcements[0].title}
                  </p>
                  <p className="truncate">{announcements[0].house} • {announcements[0].createdAt}</p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Send Announcement Modal */}
      {showAnnouncementModal && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAnnouncementModal(false)}
        >
          <form
            onSubmit={handlePublishAnnouncement}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-xl space-y-3"
          >
            <h3 className="font-newsreader text-lg font-semibold text-[#102E24]">
              Send House Announcement
            </h3>
            <select
              value={annHouse}
              onChange={(e) => setAnnHouse(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold"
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
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
            />
            <textarea
              rows={3}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Message for residents..."
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs resize-none"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAnnouncementModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#102E24] text-white text-xs font-bold"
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
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowIntakeModal(false)}
        >
          <form
            onSubmit={handleAddIntake}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-xl space-y-3"
          >
            <h3 className="font-newsreader text-lg font-semibold text-[#102E24]">
              Start New Resident Intake
            </h3>
            <input
              type="text"
              value={newIntakeName}
              onChange={(e) => setNewIntakeName(e.target.value)}
              placeholder="Resident full name"
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs"
            />
            <select
              value={newIntakeHouse}
              onChange={(e) =>
                setNewIntakeHouse(e.target.value as 'Creekside' | 'Whitaker' | 'Benzing')
              }
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="Creekside">Creekside House (3913 Creekside Dr)</option>
              <option value="Whitaker">Whitaker House (5169 Whitaker Dr)</option>
              <option value="Benzing">Benzing House (83 Benzing Rd)</option>
            </select>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowIntakeModal(false)}
                className="px-4 py-2 rounded-xl bg-stone-100 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#102E24] text-white text-xs font-bold"
              >
                Create Intake
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
