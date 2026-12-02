import React, { useState } from 'react';
import { IOSStatusBar, SafeAvatar } from '../components/ScreenChrome';
import {
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from '../components/WorkspaceConfirmModal';
import { ASSETS, SPONSORS_DATA } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { createGoogleContact } from '../lib/workspaceSuiteApi';

type SponsorFilter = 'all' | 'aa-na' | 'faith' | '5plus' | 'nashville';

export const SponsorsDirectory: React.FC = () => {
  const {
    navigate,
    openWorkspaceTab,
    requestedSponsors,
    toggleSponsorRequest,
    showToast,
    recordWorkspaceExport,
  } = useApp();
  const { googleAccessToken } = useAuth();
  const [activeFilter, setActiveFilter] = useState<SponsorFilter>('all');
  const [search, setSearch] = useState('');
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [confirmContact, setConfirmContact] = useState<WorkspaceConfirmRequest | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  const filters: { id: SponsorFilter; label: string }[] = [
    { id: 'all', label: 'All (14)' },
    { id: 'aa-na', label: '12-Step AA/NA' },
    { id: 'faith', label: 'Faith-Based' },
    { id: '5plus', label: '5+ Years Clean' },
    { id: 'nashville', label: 'Nashville Local' },
  ];

  const filteredSponsors = SPONSORS_DATA.filter((s) => {
    const matchesPill = activeFilter === 'all' || s.filters.includes(activeFilter);
    const q = search.toLowerCase().trim();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.role.toLowerCase().includes(q) ||
      s.quote.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q));
    return matchesPill && matchesQuery;
  });

  return (
    <div className="w-full h-full bg-surface text-on-surface flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      {/* Top Sticky Header */}
      <header className="w-full z-40 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(27,56,43,0.04)] shrink-0">
        <div className="h-14 px-margin flex items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm min-w-0">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate('approach-1-home', 'push_back')}
              className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors -ml-2 shrink-0"
            >
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-secondary-fixed text-[18px]">
                  spa
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary truncate">
                  Dry Ground Recovery
                </span>
                <h1 className="font-headline-md text-headline-md text-on-surface truncate">
                  Sponsors &amp; Mentors
                </h1>
              </div>
            </div>
          </div>
          <div className="flex items-center shrink-0 ml-space-xs">
            <SafeAvatar
              src={ASSETS.brandonPeer}
              alt="Jordan Davis"
              initials="JD"
              className="w-8 h-8 rounded-full ring-2 ring-surface-container-high"
            />
          </div>
        </div>
      </header>

      {/* Main Scrollable Feed */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-24">
        <div className="px-margin pt-space-md pb-space-xl flex flex-col gap-space-lg">
          {/* Header / Intro Banner */}
          <div className="flex flex-col gap-space-xs">
            <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-surface-container text-secondary">
              <span className="material-symbols-outlined text-[15px]">verified_user</span>
              <span className="font-label-sm text-label-sm uppercase">Fellowship Network</span>
            </div>
            <h2 className="font-headline-xl-mobile text-headline-xl-mobile text-on-surface">
              Find a Sponsor or Mentor
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Walk alongside men with lived experience, grounded in the 12 steps and long-term
              recovery.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-margin px-margin no-scrollbar">
            {filters.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  className={`pill-filter shrink-0 px-3.5 py-1.5 rounded-full font-label-md text-label-md transition-colors ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-space-sm">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">
                search
              </span>
              <input
                id="sponsor-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, background, or fellowship..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-sm text-body-sm shadow-sm focus:outline-none transition-all"
              />
            </div>
            <button
              type="button"
              aria-label="Filter options"
              onClick={() => {
                setActiveFilter('all');
                setSearch('');
                showToast('Filters reset to show all Nashville mentors');
              }}
              className="shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px] text-secondary">tune</span>
              <span className="font-label-md text-label-md">Filter (2)</span>
            </button>
          </div>

          {/* Grounded Wisdom Callout */}
          <div className="p-space-md rounded-2xl bg-surface-container-low shadow-sm flex items-start gap-space-sm">
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[20px]">anchor</span>
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-title-md text-title-md text-on-surface">
                Why having a sponsor matters
              </span>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Having an experienced guide who has walked the 12 steps is vital for lasting
                sobriety, honest accountability, and building deep, unshakeable roots.
              </p>
            </div>
          </div>

          {/* Sponsor Cards */}
          <div className="flex flex-col gap-space-md" id="sponsor-list">
            {filteredSponsors.map((sp) => {
              const requested = requestedSponsors.includes(sp.id);
              return (
                <article
                  key={sp.id}
                  className="sponsor-card p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col gap-space-md transition-transform duration-200"
                >
                  <div className="flex items-start gap-space-sm">
                    <div className="relative shrink-0">
                      <SafeAvatar
                        src={sp.avatar}
                        alt={sp.name}
                        initials={sp.name.slice(0, 2)}
                        className="w-16 h-16 rounded-2xl shadow-sm bg-surface-container"
                      />
                      {sp.hasStory ? (
                        <span
                          title="Certified Mentor"
                          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary-container text-secondary-fixed flex items-center justify-center text-[12px] shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[13px]">shield</span>
                        </span>
                      ) : (
                        <span
                          title="Accepting Sponsees"
                          className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-2 ring-surface-container-lowest"
                        />
                      )}
                    </div>

                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-headline-md text-headline-md text-on-surface truncate">
                          {sp.name}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm shrink-0 font-semibold ${
                            sp.id === 'sp1'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                              : sp.id === 'sp3'
                                ? 'bg-surface-container-highest text-on-surface-variant'
                                : 'bg-secondary-fixed text-on-secondary-fixed'
                          }`}
                        >
                          {sp.cleanBadge}
                        </span>
                      </div>
                      <span className="font-label-md text-label-md text-secondary truncate">
                        {sp.role}
                      </span>
                      <div className="flex items-center gap-1.5 mt-1 text-outline font-body-sm text-body-sm truncate">
                        <span className="material-symbols-outlined text-[14px]">
                          {sp.metaIcon}
                        </span>
                        <span
                          className={
                            sp.id === 'sp2' || sp.id === 'sp4'
                              ? 'text-secondary font-medium truncate'
                              : 'truncate'
                          }
                        >
                          {sp.meta}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Focus Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {sp.tags.map((tag, idx) => (
                      <span
                        key={tag}
                        className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm ${
                          sp.id === 'sp1' && idx === 2
                            ? 'bg-secondary-container/60 text-on-secondary-fixed-variant'
                            : 'bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="font-body-md text-body-md text-on-surface-variant italic leading-relaxed pl-3 border-l-2 border-primary/20">
                    {sp.quote}
                  </p>

                  {/* Affiliation */}
                  <div className="p-2.5 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface truncate">
                        <span className="material-symbols-outlined text-[16px] text-secondary">
                          {sp.affiliationIcon}
                        </span>
                        <span className="truncate font-medium">{sp.affiliation}</span>
                      </div>
                      {sp.statusPill && (
                        <span className="font-label-sm text-label-sm text-secondary bg-secondary-container px-2 py-0.5 rounded-full shrink-0">
                          {sp.statusPill}
                        </span>
                      )}
                    </div>
                    {sp.schedule && (
                      <div className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-[16px] text-outline">
                          schedule
                        </span>
                        <span className="truncate">{sp.schedule}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Row */}
                  <div className="flex items-center gap-space-sm pt-1">
                    <button
                      type="button"
                      disabled={requested}
                      onClick={() => toggleSponsorRequest(sp.id, sp.name)}
                      className={`request-btn flex-1 py-3 px-4 rounded-xl font-title-md text-title-md transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                        requested
                          ? 'bg-surface-container-highest text-on-surface-variant'
                          : 'bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98]'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${
                          requested ? 'text-secondary' : ''
                        }`}
                      >
                        {requested ? 'check' : 'person_add'}
                      </span>
                      <span>{requested ? 'Requested' : 'Request Connection'}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Save ${sp.name} to Google Contacts`}
                      onClick={() => {
                        if (!googleAccessToken) {
                          showToast('Sign in with Google to save sponsors to Google Contacts');
                          openWorkspaceTab('tasks-contacts');
                          return;
                        }
                        const parts = sp.name.trim().split(/\s+/);
                        setConfirmContact({
                          title: `Save ${sp.name} to Google Contacts?`,
                          description: `Adds ${sp.name} (${sp.role} — ${sp.affiliation}) to your Google Contacts directory.`,
                          targetName: `${sp.name} • ${sp.role}`,
                          confirmLabel: 'Save Contact',
                          onConfirm: async () => {
                            const saved = await createGoogleContact(googleAccessToken, {
                              givenName: parts[0],
                              familyName: parts.slice(1).join(' '),
                              title: sp.role,
                              organization: 'Dry Ground Recovery Network',
                              notes: `${sp.affiliation}${sp.schedule ? ` • ${sp.schedule}` : ''}`,
                            });
                            recordWorkspaceExport({
                              provider: 'google_contacts',
                              fileId: saved.resourceName,
                              fileName: saved.displayName,
                              webViewLink: 'https://contacts.google.com/',
                              exportType: 'Sponsor Saved to Contacts',
                              rowCount: 1,
                            });
                            showToast(`${sp.name} saved to Google Contacts!`);
                          },
                        });
                      }}
                      className="px-3 py-3 rounded-xl bg-surface-container text-primary hover:bg-surface-container-high active:scale-[0.98] text-xs font-bold transition-all shrink-0 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">contacts</span>
                      <span>Save</span>
                    </button>
                    {sp.hasStory && (
                      <button
                        type="button"
                        onClick={() => setShowStoryModal(true)}
                        className="story-btn px-3.5 py-3 rounded-xl bg-surface-container text-secondary hover:bg-surface-container-high active:scale-[0.98] font-title-md text-title-md transition-all shrink-0"
                      >
                        Story
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Guidance Card */}
          <div className="mt-space-sm p-space-lg rounded-3xl bg-surface-container-high/70 shadow-sm flex flex-col gap-space-md items-center text-center">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[24px]">support_agent</span>
            </div>
            <div className="flex flex-col gap-1 max-w-sm">
              <h4 className="font-title-md text-title-md text-on-surface">
                Need help choosing your guide?
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Talk with your House Manager during your weekly 1-on-1 check-in or request a
                personalized matching consultation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Consultation request placed on next weekly agenda.')}
              className="w-full max-w-xs py-3 px-5 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-bright font-title-md text-title-md shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px] text-secondary">forum</span>
              <span>Ask House Manager for Match</span>
            </button>
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              Dry Ground Sobriety Framework • Nashville, TN
            </span>
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 inset-x-0 w-full z-40 pb-3 bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(27,56,43,0.05)]">
        <div className="flex justify-around items-center h-14 px-space-xs">
          <a
            href="#home"
            data-path="home"
            onClick={(e) => {
              e.preventDefault();
              navigate('approach-1-home', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-xl text-on-surface-variant hover:text-on-surface transition-colors gap-0.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]">home</span>
            <span className="font-label-sm text-label-sm tracking-normal">Home</span>
          </a>

          <a
            href="#meetings"
            data-path="meetings"
            onClick={(e) => {
              e.preventDefault();
              navigate('meetings-finder', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-xl text-on-surface-variant hover:text-on-surface transition-colors gap-0.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]">groups</span>
            <span className="font-label-sm text-label-sm tracking-normal">Meetings</span>
          </a>

          <a
            href="#sponsors"
            data-path="sponsors-&-mentors"
            aria-current="page"
            onClick={(e) => e.preventDefault()}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-colors gap-0.5 shrink-0 text-primary font-title-md"
          >
            <span className="material-symbols-outlined text-[22px]">handshake</span>
            <span className="font-label-sm text-label-sm tracking-normal">Sponsors</span>
          </a>

          <a
            href="#resources"
            data-path="resources"
            onClick={(e) => {
              e.preventDefault();
              navigate('media-library', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-xl text-on-surface-variant hover:text-on-surface transition-colors gap-0.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]">menu_book</span>
            <span className="font-label-sm text-label-sm tracking-normal">Resources</span>
          </a>

          <a
            href="#more"
            data-path="more"
            onClick={(e) => {
              e.preventDefault();
              navigate('approach-2-focused', 'none');
            }}
            className="flex flex-col items-center justify-center w-14 h-12 rounded-xl text-on-surface-variant hover:text-on-surface transition-colors gap-0.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]">more_horiz</span>
            <span className="font-label-sm text-label-sm tracking-normal">More</span>
          </a>
        </div>
      </nav>

      {/* Jon's Journey Story Modal */}
      {showStoryModal && (
        <div
          className="absolute inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowStoryModal(false)}
        >
          <div
            className="w-full bg-surface-container-lowest rounded-3xl p-space-lg flex flex-col gap-space-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">auto_stories</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface">
                  Jon&apos;s Journey
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowStoryModal(false)}
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              &ldquo;In late 2020, I found myself on the edge. God met me right in the midst of
              brokenness and gave me back my dignity through the rooms of recovery. Dry Ground
              exists so that no man has to walk the path out of the valley alone.&rdquo;
            </p>
            <div className="p-3 rounded-xl bg-surface-container-low flex items-center gap-2 text-secondary font-label-md text-label-md">
              <span className="material-symbols-outlined text-[18px]">event_repeat</span>
              <span>Leads the Thursday Night 12-Step Circle at Whitaker</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowStoryModal(false);
                showToast('Intro message routed to Jon Boucher.');
              }}
              className="w-full py-3 rounded-xl bg-primary text-on-primary font-title-md text-title-md hover:bg-primary-container active:scale-95 transition-all"
            >
              Send Introduction Message
            </button>
          </div>
        </div>
      )}
      <WorkspaceConfirmModal
        request={confirmContact}
        busy={savingContact}
        onCancel={() => setConfirmContact(null)}
        onConfirm={async () => {
          if (!confirmContact) return;
          setSavingContact(true);
          try {
            await confirmContact.onConfirm();
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Unable to save contact.');
          } finally {
            setSavingContact(false);
            setConfirmContact(null);
          }
        }}
      />
    </div>
  );
};
