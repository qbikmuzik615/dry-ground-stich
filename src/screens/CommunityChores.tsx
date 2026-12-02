import React, { useState } from 'react';
import { IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

type AreaFilter = 'all' | 'mine' | 'kitchen' | 'living' | 'bathrooms' | 'exterior';

export const CommunityChores: React.FC = () => {
  const { navigate, openWorkspaceTab, choreSteps, toggleChoreStep, toggleAllChores, showToast } =
    useApp();
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    kitchen: true,
    living: false,
    bathrooms: false,
    exterior: false,
  });
  const [modalMode, setModalMode] = useState<'supply' | 'trade' | null>(null);
  const [modalNote, setModalNote] = useState('');

  const doneCount = choreSteps.filter((c) => c.done).length;
  const allDone = doneCount === choreSteps.length;

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const showKitchen = areaFilter === 'all' || areaFilter === 'mine' || areaFilter === 'kitchen';
  const showLiving = areaFilter === 'all' || areaFilter === 'living';
  const showBathrooms = areaFilter === 'all' || areaFilter === 'bathrooms';
  const showExterior = areaFilter === 'all' || areaFilter === 'exterior';

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-12 select-none">
        {/* Top Navigation & Context Bar */}
        <div className="w-full px-margin pt-3 pb-4 bg-surface-container-lowest shadow-sm flex flex-col gap-space-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-sm">
              <div className="w-9 h-9 rounded-xl bg-primary-container/10 flex items-center justify-center p-1.5 shadow-sm">
                <svg className="w-full h-full text-primary" fill="currentColor" viewBox="0 0 100 100">
                  <path d="M50 14 L20 40 L28 40 L28 62 L72 62 L72 40 L80 40 Z" />
                  <path d="M60 22 L68 22 L68 33 L60 33 Z" />
                  <rect fill="#FAF8F5" height="18" rx="1" width="12" x="44" y="44" />
                  <line stroke="currentColor" strokeWidth="2" x1="50" x2="50" y1="44" y2="62" />
                  <line stroke="currentColor" strokeWidth="2" x1="44" x2="56" y1="52" y2="52" />
                  <path
                    d="M12 64 Q50 63 88 64"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                  <path
                    d="M50 64 Q48 76 38 82 Q30 86 22 84 M38 82 Q34 91 26 93 M50 64 Q52 78 62 84 Q72 87 78 84 M62 84 Q66 92 74 94 M50 64 Q50 82 50 96"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                </svg>
              </div>
              <div>
                <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase block">
                  Dry Ground Recovery
                </span>
                <h1 className="font-title-md text-title-md text-on-surface">
                  House Chores &amp; Order
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="button"
                tabIndex={0}
                title="Back to Home"
                onClick={() => navigate('approach-1-home', 'push_back')}
                onKeyDown={(e) => e.key === 'Enter' && navigate('approach-1-home', 'push_back')}
                className="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed font-label-md text-label-md font-bold shadow-sm cursor-pointer hover:ring-2 hover:ring-secondary transition"
              >
                JD
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-body-sm pt-1">
            <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm">
              <span className="material-symbols-outlined text-[16px] text-secondary">home_pin</span>
              <span className="font-medium text-on-surface">Creekside House</span>
              <span className="text-outline-variant">•</span>
              <span>Nashville, TN</span>
            </div>
            <span className="font-label-sm text-label-sm bg-surface-container-high px-2 py-0.5 rounded-full text-on-surface-variant">
              Week 4 Rotation
            </span>
          </div>

          <div className="mt-1 bg-surface-container-low p-2.5 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-on-secondary">
                <span className="material-symbols-outlined text-[15px]">verified</span>
              </div>
              <div>
                <p className="font-label-md text-label-md text-on-surface leading-tight font-semibold">
                  100% On-Time House Record
                </p>
                <p className="font-body-sm text-[11px] text-on-surface-variant leading-none mt-0.5">
                  Manager Audit: Friday 7:00 PM
                </p>
              </div>
            </div>
            <span className="font-label-sm text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-secondary-container text-on-secondary-container">
              Solid Standing
            </span>
          </div>
        </div>

        <div className="px-margin flex flex-col gap-space-lg pt-space-md">
          {/* Primary Hero Card: Personal Duty Assignment */}
          <section className="relative bg-surface-container-lowest rounded-2xl p-space-md shadow-card overflow-hidden">
            <div className="absolute -right-12 -top-12 w-36 h-36 bg-gradient-to-br from-secondary-fixed/40 via-surface-tint/5 to-transparent rounded-full pointer-events-none" />
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm font-semibold uppercase tracking-wider text-secondary bg-secondary-container/60 px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                Your Weekly Assignment
              </span>
              <span className="font-label-sm text-label-sm text-on-tertiary-container bg-tertiary-fixed/60 px-2 py-0.5 rounded-md flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">timer</span>
                {allDone ? 'Verified Today' : 'Due in 4h 15m'}
              </span>
            </div>

            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mb-1">
              Deep Kitchen Sanitization &amp; Dish Rotation
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
              Main kitchen zone • Keep the communal hearth immaculate for the brotherhood.
            </p>

            <div className="bg-surface-container-low rounded-xl p-3.5 flex flex-col gap-2.5 mb-space-md">
              <div className="flex items-center justify-between text-label-sm text-on-surface-variant pb-1">
                <span className="uppercase tracking-wider font-semibold">Sanitization Protocol</span>
                <span className="font-semibold text-secondary" id="progress-indicator">
                  {doneCount} of {choreSteps.length} done
                </span>
              </div>

              {choreSteps.map((step) => (
                <label
                  key={step.id}
                  className="flex items-start gap-3 cursor-pointer group select-none"
                >
                  <input
                    type="checkbox"
                    checked={step.done}
                    onChange={() => toggleChoreStep(step.id)}
                    className="task-checkbox mt-0.5 w-5 h-5 rounded-md text-secondary focus:ring-0 cursor-pointer bg-surface-container-lowest border-outline-variant"
                  />
                  <span
                    className={`font-body-md text-body-md text-on-surface transition-opacity ${
                      step.done ? 'line-through opacity-60 group-hover:opacity-80' : ''
                    }`}
                  >
                    {step.label}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                id="complete-btn"
                onClick={() => {
                  toggleAllChores();
                  showToast(
                    allDone ? 'Kitchen chore reopened' : 'Kitchen duty marked complete for today!'
                  );
                }}
                className={`w-full py-3.5 px-4 text-on-primary rounded-xl font-title-md text-title-md font-semibold flex items-center justify-center gap-2 shadow-soft active:scale-[0.98] transition-all ${
                  allDone ? 'bg-secondary' : 'bg-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">task_alt</span>
                <span id="complete-btn-text">
                  {allDone ? 'Duty Fully Completed ✓' : 'Mark Completed for Today'}
                </span>
              </button>

              <div className="flex items-center justify-between text-label-sm text-on-surface-variant px-1 pt-1 gap-2">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="material-symbols-outlined text-[15px] text-secondary">
                    verified_user
                  </span>
                  Last verified: Yesterday by Dave
                </span>
                <button
                  type="button"
                  onClick={() => openWorkspaceTab('tasks-contacts')}
                  className="text-[11px] font-bold text-primary underline underline-offset-2 shrink-0 cursor-pointer"
                >
                  Sync Google Tasks →
                </button>
              </div>
            </div>
          </section>

          {/* Household Roster */}
          <section className="flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Household Roster
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Daily shared duties for Creekside residents
                </p>
              </div>
              <div className="text-right">
                <span className="font-label-md text-label-md font-bold text-secondary bg-secondary-fixed/50 px-2 py-1 rounded-lg">
                  {allDone ? '12' : '11'} / 14 Done
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 text-label-md -mx-margin px-margin">
              {(
                [
                  { id: 'all', label: 'All Areas (14)' },
                  { id: 'mine', label: 'My Tasks (1)' },
                  { id: 'kitchen', label: 'Kitchen' },
                  { id: 'living', label: 'Living Room' },
                  { id: 'bathrooms', label: 'Bathrooms' },
                  { id: 'exterior', label: 'Exterior' },
                ] as const
              ).map((tab) => {
                const active = areaFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setAreaFilter(tab.id);
                      if (tab.id !== 'all' && tab.id !== 'mine') {
                        setOpenGroups((prev) => ({ ...prev, [tab.id]: true }));
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-primary text-on-primary font-semibold shadow-sm'
                        : 'bg-surface-container-high text-on-surface-variant font-medium hover:bg-surface-container-highest'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Accordion Cards */}
          <div className="flex flex-col gap-3">
            {showKitchen && (
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-card flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => toggleGroup('kitchen')}
                  className="w-full flex items-center justify-between text-left focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[19px]">skillet</span>
                    </div>
                    <div>
                      <h3 className="font-title-md text-title-md text-on-surface">
                        Kitchen &amp; Dining Hearth
                      </h3>
                      <p className="font-body-sm text-[12px] text-on-surface-variant">
                        {allDone ? '3 of 3 completed today' : '2 of 3 completed today'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-label-sm text-label-sm font-semibold px-2 py-0.5 rounded-md ${
                        allDone
                          ? 'bg-secondary-fixed/60 text-on-secondary-fixed-variant'
                          : 'bg-tertiary-fixed-dim/40 text-on-tertiary-fixed-variant'
                      }`}
                    >
                      {allDone ? '100%' : '1 Active'}
                    </span>
                    <span className="material-symbols-outlined text-outline">
                      {openGroups.kitchen ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openGroups.kitchen && (
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="p-3 rounded-xl bg-secondary-fixed/20 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-sm text-xs font-bold">
                          JD
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-title-md text-[13px] font-semibold text-on-surface">
                              Jordan D. (You)
                            </span>
                            <span className="font-label-sm text-[10px] text-secondary font-bold">
                              ASSIGNED
                            </span>
                          </div>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Sanitization &amp; dish rotation
                          </p>
                        </div>
                      </div>
                      <span className="font-label-sm text-[11px] font-semibold text-on-tertiary-container bg-surface-container-lowest px-2 py-0.5 rounded shadow-sm">
                        {allDone ? 'Completed' : 'In Progress'}
                      </span>
                    </div>

                    {areaFilter !== 'mine' && (
                      <>
                        <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                              MK
                            </div>
                            <div>
                              <span className="font-title-md text-[13px] font-semibold text-on-surface">
                                Mike K.
                              </span>
                              <p className="font-body-sm text-[12px] text-on-surface-variant">
                                Refrigerator purge &amp; microwave wipe
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                            <span className="material-symbols-outlined text-[16px]">
                              check_circle
                            </span>
                            Done 8:30 AM
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                              TW
                            </div>
                            <div>
                              <span className="font-title-md text-[13px] font-semibold text-on-surface">
                                Tyler W.
                              </span>
                              <p className="font-body-sm text-[12px] text-on-surface-variant">
                                Dining table clear &amp; floor sweep
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                            <span className="material-symbols-outlined text-[16px]">
                              check_circle
                            </span>
                            Done 9:15 AM
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {showLiving && (
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-card flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleGroup('living')}
                  className="w-full flex items-center justify-between text-left focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[19px]">weekend</span>
                    </div>
                    <div>
                      <h3 className="font-title-md text-title-md text-on-surface">
                        Living Room &amp; Fellowship Area
                      </h3>
                      <p className="font-body-sm text-[12px] text-on-surface-variant">
                        All 2 tasks completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-label-sm font-semibold bg-secondary-fixed/60 text-on-secondary-fixed-variant px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">done_all</span> 100%
                    </span>
                    <span className="material-symbols-outlined text-outline">
                      {openGroups.living ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openGroups.living && (
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                          AL
                        </div>
                        <div>
                          <span className="font-title-md text-[13px] font-semibold text-on-surface">
                            Alex L.
                          </span>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Couch vacuum &amp; throw arrangement
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Done 7:45 AM
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                          RS
                        </div>
                        <div>
                          <span className="font-title-md text-[13px] font-semibold text-on-surface">
                            Robert S.
                          </span>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Dust electronics, blinds &amp; floor mop
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Done 10:00 AM
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {showBathrooms && (
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-card flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleGroup('bathrooms')}
                  className="w-full flex items-center justify-between text-left focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[19px]">clean_hands</span>
                    </div>
                    <div>
                      <h3 className="font-title-md text-title-md text-on-surface">
                        Common Bathrooms
                      </h3>
                      <p className="font-body-sm text-[12px] text-on-surface-variant">
                        1 of 2 completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-label-sm font-semibold bg-surface-container-highest text-on-surface-variant px-2 py-0.5 rounded-md">
                      1 Pending
                    </span>
                    <span className="material-symbols-outlined text-outline">
                      {openGroups.bathrooms ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openGroups.bathrooms && (
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                          JD
                        </div>
                        <div>
                          <span className="font-title-md text-[13px] font-semibold text-on-surface">
                            Jason D.
                          </span>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Downstairs half-bath &amp; mirror polish
                          </p>
                        </div>
                      </div>
                      <span className="font-label-sm text-[11px] font-semibold text-outline px-2 py-0.5 rounded bg-surface-container-high">
                        Pending tonight
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                          CM
                        </div>
                        <div>
                          <span className="font-title-md text-[13px] font-semibold text-on-surface">
                            Chris M.
                          </span>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Upstairs shower scrub &amp; fresh mats
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Done 8:05 AM
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {showExterior && (
              <div className="bg-surface-container-lowest rounded-2xl p-space-md shadow-card flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleGroup('exterior')}
                  className="w-full flex items-center justify-between text-left focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[19px]">yard</span>
                    </div>
                    <div>
                      <h3 className="font-title-md text-title-md text-on-surface">
                        Exterior Porch &amp; Grounds
                      </h3>
                      <p className="font-body-sm text-[12px] text-on-surface-variant">
                        1 task verified
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-label-sm text-label-sm font-semibold bg-secondary-fixed/60 text-on-secondary-fixed-variant px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">done_all</span> 100%
                    </span>
                    <span className="material-symbols-outlined text-outline">
                      {openGroups.exterior ? 'expand_less' : 'expand_more'}
                    </span>
                  </div>
                </button>

                {openGroups.exterior && (
                  <div className="flex flex-col gap-2 pt-2">
                    <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-surface-container-highest text-on-surface-variant flex items-center justify-center font-label-sm text-xs font-semibold">
                          BR
                        </div>
                        <div>
                          <span className="font-title-md text-[13px] font-semibold text-on-surface">
                            Ben R.
                          </span>
                          <p className="font-body-sm text-[12px] text-on-surface-variant">
                            Front porch sweep &amp; curb trash roll-out
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-secondary font-label-sm text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Done 7:15 AM
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Brotherhood Accountability & Supply Note */}
          <div className="bg-surface-container-high rounded-2xl p-space-md flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-surface-container-lowest flex items-center justify-center text-secondary shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-[20px]">handshake</span>
              </div>
              <div>
                <h4 className="font-title-md text-[14px] text-on-surface font-semibold">
                  Brotherhood Accountability
                </h4>
                <p className="font-body-sm text-[12px] text-on-surface-variant leading-relaxed mt-0.5">
                  Shared chores build self-respect and steady routine. Need cleaning supplies, have
                  a shift conflict, or need a peer chore trade?
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setModalNote('');
                  setModalMode('supply');
                }}
                className="flex-1 py-2.5 px-3 bg-surface-container-lowest hover:bg-surface text-primary rounded-xl font-label-md text-label-md font-semibold text-center shadow-sm active:scale-[0.98] transition-all"
              >
                Request Supply Restock
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalNote('');
                  setModalMode('trade');
                }}
                className="flex-1 py-2.5 px-3 bg-surface-container-lowest hover:bg-surface text-secondary rounded-xl font-label-md text-label-md font-semibold text-center shadow-sm active:scale-[0.98] transition-all"
              >
                Request Chore Trade
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Supply Restock / Chore Trade Modal */}
      {modalMode && (
        <div
          className="absolute inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-primary">
                {modalMode === 'supply' ? 'Request Supply Restock' : 'Request Peer Chore Trade'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-on-surface-variant">
              {modalMode === 'supply'
                ? 'Let House Manager Dave know which supplies are running low at Creekside.'
                : 'Send a swap request to your Creekside housemates due to a work or meeting conflict.'}
            </p>
            <textarea
              rows={3}
              value={modalNote}
              onChange={(e) => setModalNote(e.target.value)}
              placeholder={
                modalMode === 'supply'
                  ? 'e.g., Dish soap, trash bags (33 gal), paper towels...'
                  : 'e.g., Working closing shift Thursday, can swap kitchen for porch sweep with Ben R.'
              }
              className="w-full rounded-xl border border-outline-variant/60 bg-surface-container-low p-3 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
            />
            <button
              type="button"
              onClick={() => {
                setModalMode(null);
                showToast(
                  modalMode === 'supply'
                    ? 'Supply restock request sent to Creekside House Manager'
                    : 'Chore trade request posted to Creekside Roster'
                );
              }}
              className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold"
            >
              Submit Request
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
