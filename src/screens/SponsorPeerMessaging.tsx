import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar, SafeAvatar } from '../components/ScreenChrome';
import { ASSETS } from '../data/mockData';
import { useApp } from '../context/AppContext';

type ThreadFilter = 'sponsors' | 'house' | 'all';

const TRUSTED_CIRCLE = [
  { name: 'Dave K.', short: 'Dave K.', meta: '8 Yrs Cln', role: '12-Step Sponsor', avatar: ASSETS.daveMiller, online: true, threadId: 't1' },
  { name: 'Marcus D.', short: 'Marcus D.', meta: 'Staff Mgr', role: 'House Manager', avatar: ASSETS.marcusVance, online: true, threadId: 't2' },
  { name: 'Brandon T.', short: 'Brandon T.', meta: '1.5 Yrs', role: 'Senior Peer Buddy', avatar: ASSETS.brandonPeer, online: true, threadId: 't4' },
  { name: 'Jon Boucher', short: 'Jon B.', meta: 'Director', role: 'Director & Founder', avatar: ASSETS.jonBoucher, online: false, threadId: 't5' },
  { name: 'Chris L.', short: 'Chris L.', meta: 'Room 2B', role: 'Housemate Rm 2B', avatar: ASSETS.robertChen, online: false, threadId: 't3' },
];

export const SponsorPeerMessaging: React.FC = () => {
  const { navigate, openWorkspaceTab, threads, sendMessageToThread, showToast } = useApp();
  const [filter, setFilter] = useState<ThreadFilter>('sponsors');
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sosActive, setSosActive] = useState(false);

  const visibleThreads =
    filter === 'all' ? threads : threads.filter((t) => t.category === filter);

  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  const handleSend = () => {
    if (!activeThread || !draft.trim()) return;
    sendMessageToThread(activeThread.id, draft.trim());
    setDraft('');
  };

  const triggerSos = () => {
    setSosActive(true);
    showToast('Sponsor SOS alert sent to Dave K. & Marcus D.');
    setTimeout(() => setSosActive(false), 5000);
  };

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Top Navigation & Community Header */}
        <header className="px-5 pt-3 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate('notifications', 'push_back')}
              className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-lg">arrow_back</span>
            </button>
            <div className="flex items-center gap-2.5">
              <DryGroundLogo className="w-8 h-8 rounded-full bg-surface-container-high p-1" />
              <div>
                <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface font-semibold tracking-tight">
                  Messages &amp; Support
                </h1>
                <p className="font-label-sm text-label-sm text-secondary flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary inline-block" />
                  Dry Ground • Creekside House
                </p>
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Compose new message"
            onClick={() => setActiveThreadId(threads[0].id)}
            className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-xl">edit_square</span>
          </button>
        </header>

        {/* Emergency Craving & Crisis Shield */}
        <section className="mx-5 my-2">
          <div className="relative overflow-hidden rounded-2xl bg-tertiary-container text-on-tertiary shadow-lg p-4">
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-base">crisis_alert</span>
                </div>
                <span className="font-title-md text-title-md font-bold tracking-tight text-on-tertiary">
                  Immediate Craving &amp; Safety
                </span>
              </div>
              <span className="bg-tertiary-fixed-dim/25 text-tertiary-fixed text-label-sm font-label-sm px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                24/7 Shield
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-tertiary-fixed/90 mb-3 leading-relaxed">
              Safe, confidential &amp; immediate assistance. You never have to carry this moment
              alone.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => showToast('24/7 Nashville Recovery Desk & 988 ready: (615) 707-3969')}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed font-title-md text-body-sm font-semibold active:opacity-90 shadow-sm transition-opacity text-center"
              >
                <span className="material-symbols-outlined text-base">phone_in_talk</span>
                <span>988 / House Desk</span>
              </button>
              <button
                type="button"
                id="sosBtn"
                onClick={triggerSos}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-on-tertiary-container/30 text-on-tertiary font-title-md text-body-sm font-semibold active:opacity-85 transition-opacity text-center"
              >
                <span className="material-symbols-outlined text-base">emergency</span>
                <span>{sosActive ? 'Alert Sent ✓' : 'Sponsor SOS'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Horizontal Trusted Circle Tray */}
        <section className="mt-4 mb-2">
          <div className="px-5 flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-secondary text-base">
                shield_person
              </span>
              <h2 className="font-title-md text-title-md text-on-surface font-semibold">
                Trusted Circle
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('sponsors-directory', 'push')}
              className="font-label-sm text-label-sm text-secondary font-bold tracking-wide uppercase hover:underline"
            >
              House Directory
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto px-5 no-scrollbar py-1">
            {TRUSTED_CIRCLE.map((person) => (
              <div
                key={person.name}
                onClick={() => setActiveThreadId(person.threadId)}
                className="flex flex-col items-center min-w-[70px] text-center cursor-pointer group"
              >
                <div className="relative mb-1.5">
                  <SafeAvatar
                    src={person.avatar}
                    alt={person.name}
                    initials={person.short.slice(0, 2)}
                    className="w-14 h-14 rounded-full shadow-sm ring-2 ring-secondary/40"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-surface ${
                      person.online ? 'bg-secondary' : 'bg-outline'
                    }`}
                  />
                </div>
                <span className="font-title-md text-label-sm font-semibold text-on-surface truncate w-16">
                  {person.short}
                </span>
                <span className="font-label-sm text-[10px] text-secondary font-medium truncate w-16">
                  {person.meta}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Google Workspace Chat & Virtual Admin Meet Quick Bar */}
        <section className="px-5 mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => openWorkspaceTab('chat-rides')}
            className="p-2.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex items-center gap-2 text-left hover:bg-surface-container transition cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">directions_car</span>
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-on-surface truncate">Google Chat Rides</p>
              <p className="text-[10px] text-on-surface-variant truncate">3-House Carpool</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => openWorkspaceTab('meet-calendar')}
            className="p-2.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 shadow-sm flex items-center gap-2 text-left hover:bg-surface-container transition cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-primary-container text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">videocam</span>
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-on-surface truncate">Admin Google Meet</p>
              <p className="text-[10px] text-on-surface-variant truncate">Live &amp; Minutes</p>
            </div>
          </button>
        </section>

        {/* Segmented Tab Bar */}
        <section className="px-5 mt-4 mb-3">
          <div className="p-1 rounded-2xl bg-surface-container flex items-center gap-1 shadow-sm">
            <button
              type="button"
              onClick={() => setFilter('sponsors')}
              className={`flex-1 py-2 rounded-xl text-center font-title-md text-body-sm transition-all ${
                filter === 'sponsors'
                  ? 'font-semibold bg-primary-container text-on-primary'
                  : 'font-medium text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sponsors &amp; Staff
            </button>
            <button
              type="button"
              onClick={() => setFilter('house')}
              className={`flex-1 py-2 rounded-xl text-center font-title-md text-body-sm transition-all ${
                filter === 'house'
                  ? 'font-semibold bg-primary-container text-on-primary'
                  : 'font-medium text-on-surface-variant hover:text-on-surface'
              }`}
            >
              House Peers
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`flex-1 py-2 rounded-xl text-center font-title-md text-body-sm transition-all flex items-center justify-center gap-1.5 ${
                filter === 'all'
                  ? 'font-semibold bg-primary-container text-on-primary'
                  : 'font-medium text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span>All</span>
              <span className="px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold">
                {threads.reduce((acc, t) => acc + t.unreadCount, 0)}
              </span>
            </button>
          </div>
        </section>

        {/* Active Conversations Thread List */}
        <section className="px-5 flex flex-col gap-2.5" id="chatListContainer">
          {visibleThreads.map((t) => (
            <article
              key={t.id}
              onClick={() => setActiveThreadId(t.id)}
              className="chat-thread-card p-3.5 rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <div className="relative flex-shrink-0">
                  {t.avatar ? (
                    <SafeAvatar
                      src={t.avatar}
                      alt={t.name}
                      initials={t.initials}
                      className="w-12 h-12 rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-2xl">cottage</span>
                    </div>
                  )}
                  {t.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-secondary ring-2 ring-surface-container-lowest" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="font-title-md text-title-md font-semibold text-on-surface truncate">
                        {t.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-secondary-container text-on-secondary-container font-label-sm text-[10px] font-bold">
                        {t.badge}
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-secondary font-semibold flex-shrink-0">
                      {t.timeAgo}
                    </span>
                  </div>
                  <p className="font-body-md text-body-sm text-on-surface font-medium truncate mb-1">
                    {t.lastMessage}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-[13px] text-secondary">
                        check_circle
                      </span>
                      {t.metaLabel}
                    </span>
                    {t.unreadCount > 0 ? (
                      <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
                        {t.unreadCount}
                      </span>
                    ) : (
                      <span className="font-label-sm text-[11px] text-on-surface-variant">
                        Delivered
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Mentor Discovery Banner */}
        <section className="mx-5 mt-4 mb-2">
          <div className="p-4 rounded-2xl bg-secondary-container text-on-secondary-container shadow-sm flex flex-col gap-3 relative overflow-hidden">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-secondary text-on-secondary flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-lg">person_search</span>
              </div>
              <div>
                <h3 className="font-title-md text-title-md font-bold text-on-secondary-fixed leading-tight">
                  Looking for a Community Mentor?
                </h3>
                <span className="font-label-sm text-[11px] text-on-secondary-fixed-variant">
                  Nashville &amp; Middle Tennessee Network
                </span>
              </div>
            </div>
            <p className="font-body-md text-body-sm text-on-secondary-fixed-variant leading-relaxed">
              Connect with verified Dry Ground alumni who have walked the same path. Filter by
              career transition, faith-based healing, or traditional 12-Step programs.
            </p>
            <button
              type="button"
              onClick={() => navigate('sponsors-directory', 'push')}
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-title-md text-body-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform shadow-sm"
            >
              <span>Search Available Mentors</span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </section>
      </div>

      {/* Interactive Chat Drawer */}
      {activeThread && (
        <div
          className="absolute inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setActiveThreadId(null)}
        >
          <aside
            className="w-full bg-surface-container-lowest rounded-t-3xl shadow-2xl p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-outline-variant rounded-full mx-auto" />
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold">
                  {activeThread.initials}
                </div>
                <div>
                  <h3 className="font-title-md text-title-md font-semibold text-on-surface">
                    {activeThread.name}
                  </h3>
                  <p className="font-label-sm text-label-sm text-secondary font-medium">
                    {activeThread.role} • Available
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveThreadId(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            <div className="bg-surface-container-low rounded-xl p-2.5 text-[11px] text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-base">lock</span>
              <span>Messages inside Dry Ground are private &amp; peer-protected.</span>
            </div>

            <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
              {activeThread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      m.sender === 'me'
                        ? 'bg-primary text-on-primary rounded-br-sm'
                        : 'bg-surface-container text-on-surface rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[10px] text-outline mt-0.5">{m.time}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
              {[
                { label: '☕ Morning shift check-in', val: 'Heading into my morning shift!' },
                { label: '📞 Quick 5-min call?', val: 'Can we jump on a 5-min call?' },
                { label: '🌱 Grateful today', val: 'Made it through today clean. Thank you.' },
              ].map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => setDraft(qr.val)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-medium"
                >
                  {qr.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message or reflection..."
                className="flex-1 bg-surface-container rounded-xl px-4 py-3 text-body-sm font-body-sm text-on-surface border-none focus:outline-none focus:ring-1 focus:ring-secondary"
              />
              <button
                type="button"
                onClick={handleSend}
                className="w-11 h-11 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-md active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-lg">send</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
