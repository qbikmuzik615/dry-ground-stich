import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar, SafeAvatar } from '../components/ScreenChrome';
import { ASSETS } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { LifeGoalCardData } from '../types';

type GoalCategoryFilter = 'all' | 'health' | 'career' | 'spirit';

export const LifeGoals: React.FC = () => {
  const { navigate, lifeGoals, toggleLifeGoalSubtask, logWalkToday, addLifeGoal } = useApp();
  const [category, setCategory] = useState<GoalCategoryFilter>('all');
  const [walkLogged, setWalkLogged] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState<LifeGoalCardData['category']>('health');

  const filteredGoals =
    category === 'all' ? lifeGoals : lifeGoals.filter((g) => g.category === category);

  const countByCat = (cat: LifeGoalCardData['category']) =>
    lifeGoals.filter((g) => g.category === cat).length;

  const allSubtasks = lifeGoals.flatMap((g) => g.subtasks);
  const doneSubtasks = allSubtasks.filter((s) => s.done).length;
  const totalTasks = allSubtasks.length + 7;
  const completedTasks = doneSubtasks + 5;
  const pct = Math.min(100, Math.round((completedTasks / totalTasks) * 100));
  const strokeDashoffset = 113.097 * (1 - pct / 100);

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Top Branding & Context Bar */}
        <div className="px-margin pt-2 pb-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate('approach-1-home', 'push_back')}
              className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-primary active:scale-95 transition"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            </button>
            <DryGroundLogo className="w-10 h-10 rounded-full shadow-sm" />
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Dry Ground Recovery
              </span>
              <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface leading-tight">
                My Recovery &amp; Goals
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 bg-surface-container-high px-2.5 py-1 rounded-full shadow-sm">
            <span className="w-2 h-2 rounded-full bg-secondary" />
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
              Creekside
            </span>
          </div>
        </div>

        <div className="px-margin pb-2">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Small daily steps lead to lasting change • Phase 1 Journey
          </p>
        </div>

        {/* Weekly Overview & Momentum Banner */}
        <div className="px-margin mb-5">
          <div className="bg-primary-container text-on-primary rounded-xl p-4 shadow-md relative overflow-hidden">
            <svg
              className="absolute -right-6 -bottom-6 w-36 h-36 opacity-10 pointer-events-none text-on-primary fill-current"
              viewBox="0 0 100 100"
            >
              <circle cx="50" cy="50" fill="none" r="46" stroke="currentColor" strokeWidth="8" />
              <path
                d="M50 4 A46 46 0 0 1 96 50"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="12"
              />
            </svg>
            <div className="flex items-start justify-between relative z-10">
              <div className="flex-1 pr-3">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="material-symbols-outlined material-symbols-filled text-secondary-fixed text-lg">
                    local_fire_department
                  </span>
                  <span className="font-label-md text-label-md text-secondary-fixed uppercase tracking-wider font-semibold">
                    18 Day Consistency Streak
                  </span>
                </div>
                <p className="font-headline-md text-headline-md text-on-primary">
                  {completedTasks} of {totalTasks} tasks complete
                </p>
                <p className="font-body-sm text-body-sm text-primary-fixed-dim mt-0.5">
                  &ldquo;Ground yourself in today; the future stands on it.&rdquo;
                </p>
              </div>

              <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 44 44">
                  <circle
                    className="text-on-primary-fixed-variant opacity-40"
                    cx="22"
                    cy="22"
                    fill="none"
                    r="18"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <circle
                    className="text-secondary-fixed transition-all duration-700"
                    cx="22"
                    cy="22"
                    fill="none"
                    r="18"
                    stroke="currentColor"
                    strokeDasharray="113.097"
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    strokeWidth="3.5"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-title-md text-title-md font-bold text-on-primary leading-none">
                    {pct}%
                  </span>
                  <span className="font-label-sm text-label-sm text-primary-fixed text-[9px] uppercase leading-tight mt-0.5">
                    Week 3
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-on-primary-fixed-variant/40 relative z-10 text-center">
              <div>
                <span className="block font-headline-md text-headline-md text-secondary-fixed">
                  4 / 5
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed-dim text-[10px]">
                  Meetings
                </span>
              </div>
              <div>
                <span className="block font-headline-md text-headline-md text-secondary-fixed">
                  {lifeGoals.find((g) => g.id === 'lg2')?.walkDaysDone ?? 5} / 7
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed-dim text-[10px]">
                  Morning Routine
                </span>
              </div>
              <div>
                <span className="block font-headline-md text-headline-md text-secondary-fixed">
                  100%
                </span>
                <span className="font-label-sm text-label-sm text-primary-fixed-dim text-[10px]">
                  House Duty
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sponsor Affirmation Micro-card */}
        <div className="px-margin mb-5">
          <div
            onClick={() => navigate('messaging', 'push')}
            className="bg-surface-container-low rounded-xl p-3 flex items-center space-x-3 shadow-sm cursor-pointer hover:bg-surface-container transition-colors"
          >
            <SafeAvatar
              src={ASSETS.daveMiller}
              alt="Sponsor Mark T."
              initials="MT"
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <p className="font-body-sm text-body-sm text-on-surface truncate font-semibold">
                Sponsor Mark T. confirmed Step 4 sync
              </p>
              <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                Sunday 3:00 PM • Creekside Library Room
              </p>
            </div>
            <span className="material-symbols-outlined text-secondary text-xl">event_available</span>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mb-4">
          <div className="flex space-x-2 overflow-x-auto px-margin no-scrollbar py-1">
            {(
              [
                { id: 'all', label: 'All Goals', count: lifeGoals.length },
                { id: 'health', label: 'Health & Sobriety', count: countByCat('health') },
                { id: 'career', label: 'Career & Purpose', count: countByCat('career') },
                { id: 'spirit', label: 'Mindfulness & Spirit', count: countByCat('spirit') },
              ] as const
            ).map((pill) => {
              const active = category === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setCategory(pill.id)}
                  className={`category-pill whitespace-nowrap px-3.5 py-1.5 rounded-full font-label-md text-label-md font-semibold transition-all shadow-sm flex items-center space-x-1.5 ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? 'bg-on-primary text-primary'
                        : 'bg-surface-container-highest text-on-surface'
                    }`}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Goals List Container */}
        <div className="px-margin space-y-4" id="goals-container">
          {filteredGoals.map((goal) => {
            const subtasksTotal = goal.subtasks.length;
            const subtasksDone = goal.subtasks.filter((s) => s.done).length;
            const goalPct =
              goal.id === 'lg1'
                ? Math.round(((subtasksDone + 1) / (subtasksTotal + 1)) * 100)
                : goal.id === 'lg2'
                  ? Math.round(((goal.walkDaysDone ?? 5) / 7) * 100)
                  : goal.id === 'lg5'
                    ? 85
                    : goal.id === 'lg6'
                      ? 75
                      : subtasksTotal
                        ? Math.round((subtasksDone / subtasksTotal) * 100)
                        : 50;

            const iconName =
              goal.id === 'lg1'
                ? 'groups'
                : goal.id === 'lg2'
                  ? 'directions_walk'
                  : goal.id === 'lg3'
                    ? 'work'
                    : goal.id === 'lg4'
                      ? 'badge'
                      : goal.id === 'lg5'
                        ? 'spa'
                        : 'menu_book';

            const isCareer = goal.category === 'career';

            return (
              <div key={goal.id} className="goal-item-card transition-all">
                <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isCareer
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                            : goal.category === 'spirit'
                              ? 'bg-secondary-fixed text-on-secondary-fixed'
                              : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg">{iconName}</span>
                      </div>
                      <div>
                        <span
                          className={`font-label-sm text-label-sm uppercase font-bold tracking-wide ${
                            isCareer ? 'text-on-tertiary-fixed-variant' : 'text-secondary'
                          }`}
                        >
                          {goal.categoryLabel}
                        </span>
                        <h2 className="font-title-md text-title-md text-on-surface">{goal.title}</h2>
                      </div>
                    </div>
                    <span
                      className={`font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-semibold ${
                        goal.id === 'lg2'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : goal.id === 'lg3'
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                            : goal.id === 'lg5'
                              ? 'bg-secondary-fixed text-on-secondary-fixed'
                              : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {goal.dueLabel}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {goal.progressLabel}
                      </span>
                      <span
                        className={`font-label-md text-label-md font-bold ${
                          isCareer ? 'text-on-tertiary-fixed-variant' : 'text-secondary'
                        }`}
                      >
                        {goalPct}%
                      </span>
                    </div>
                    <div className="w-full bg-surface-container rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          isCareer ? 'bg-on-tertiary-fixed-variant' : 'bg-secondary'
                        }`}
                        style={{ width: `${goalPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Subtasks */}
                  {goal.subtasks.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {goal.subtasks.map((st) => {
                        const isCreeksideRow = st.label.includes('Creekside House Group');
                        return (
                          <div
                            key={st.id}
                            onClick={() => {
                              if (isCreeksideRow) {
                                navigate('meetings-finder', 'push');
                              } else {
                                toggleLifeGoalSubtask(goal.id, st.id);
                              }
                            }}
                            className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low transition-colors cursor-pointer group hover:bg-surface-container"
                          >
                            <div className="flex items-center space-x-2.5 min-w-0">
                              <button
                                type="button"
                                aria-label={`Toggle ${st.label}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleLifeGoalSubtask(goal.id, st.id);
                                }}
                                className={`task-checkbox w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-transform active:scale-90 ${
                                  st.done
                                    ? 'bg-secondary text-on-secondary'
                                    : 'bg-surface-container-high text-transparent'
                                }`}
                              >
                                <span className="material-symbols-outlined text-sm font-bold">
                                  check
                                </span>
                              </button>
                              <span
                                className={`task-label font-body-sm text-body-sm truncate ${
                                  st.done
                                    ? 'line-through text-on-surface-variant'
                                    : 'font-medium text-on-surface'
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                            <span
                              className={`task-badge font-label-sm text-label-sm text-[10px] font-semibold shrink-0 ${
                                st.done
                                  ? 'text-secondary uppercase'
                                  : st.tag === 'Tonight'
                                    ? 'text-on-tertiary-container bg-tertiary-fixed px-1.5 py-0.5 rounded'
                                    : 'text-on-surface-variant bg-surface-container px-1.5 py-0.5 rounded'
                              }`}
                            >
                              {st.done ? 'Done' : st.tag ?? 'Pending'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Walk Button */}
                  {goal.hasWalkButton && (
                    <button
                      type="button"
                      disabled={walkLogged}
                      onClick={() => {
                        setWalkLogged(true);
                        logWalkToday();
                      }}
                      className={`w-full py-2.5 px-4 rounded-xl font-label-md text-label-md font-semibold transition-all flex items-center justify-center space-x-2 shadow-sm ${
                        walkLogged
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low hover:bg-secondary-container text-on-surface'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-lg ${
                          walkLogged ? 'text-on-secondary' : 'text-secondary'
                        }`}
                      >
                        {walkLogged ? 'check_circle' : 'add_task'}
                      </span>
                      <span>
                        {walkLogged ? 'Completed for Today! (+1)' : 'Complete for Today (+1)'}
                      </span>
                    </button>
                  )}

                  {/* Completed Banner */}
                  {goal.completedBanner && (
                    <div className="p-2.5 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="material-symbols-outlined text-base">check_circle</span>
                        <span className="font-body-sm text-body-sm font-semibold">
                          {goal.completedBanner}
                        </span>
                      </div>
                      <span className="font-label-sm text-label-sm bg-surface-container-lowest text-secondary px-2 py-0.5 rounded-full font-bold">
                        +10 Serenity
                      </span>
                    </div>
                  )}

                  {/* Sponsor Note */}
                  {goal.sponsorNote && (
                    <button
                      type="button"
                      onClick={() => navigate('messaging', 'push')}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-left"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="material-symbols-outlined text-secondary text-base">
                          partner_exchange
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface">
                          {goal.sponsorNote}
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant text-base">
                        chevron_right
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-margin mt-6 text-center">
          <p className="font-body-sm text-body-sm text-on-surface-variant italic">
            &ldquo;One day at a time, one milestone at a time.&rdquo;
          </p>
          <div className="w-12 h-1 bg-secondary-fixed mx-auto mt-2 rounded-full" />
        </div>
      </div>

      {/* FAB */}
      <div className="absolute bottom-6 right-5 z-40">
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-primary text-on-primary px-4 py-3 rounded-full shadow-xl hover:bg-on-primary-fixed-variant active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          <span className="font-label-md text-label-md font-bold tracking-wide">Add Goal</span>
        </button>
      </div>

      {/* Add Life Goal Modal */}
      {showAddModal && (
        <div
          className="absolute inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-primary">New Weekly Recovery Goal</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                ✕
              </button>
            </div>
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="e.g., Open savings account with counselor"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <div className="flex gap-2">
              {(
                [
                  { id: 'health', label: 'Health' },
                  { id: 'career', label: 'Career' },
                  { id: 'spirit', label: 'Spirit' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setNewGoalCategory(c.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold ${
                    newGoalCategory === c.id
                      ? 'bg-primary text-white'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newGoalTitle.trim()) return;
                addLifeGoal(newGoalTitle.trim(), newGoalCategory);
                setNewGoalTitle('');
                setShowAddModal(false);
              }}
              className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold"
            >
              Add to Recovery Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
