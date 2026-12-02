import React, { useState } from 'react';
import { IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { HabitItem } from '../types';

type FilterTarget = 'all' | 'habits' | 'coping' | 'milestones';

export const GoalsDailyHabits: React.FC = () => {
  const { navigate, openWorkspaceTab, habits, toggleHabit, addHabit, showToast } = useApp();
  const [filter, setFilter] = useState<FilterTarget>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<HabitItem['category']>('habits');

  const completedCount = habits.filter((h) => h.completed).length;
  const totalCount = habits.length;
  const percent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const habitsList = habits.filter((h) => h.category === 'habits');
  const copingList = habits.filter((h) => h.category === 'coping');
  const milestonesList = habits.filter((h) => h.category === 'milestones');

  const habitsDoneCount = habitsList.filter((h) => h.completed).length;

  const handleCardClick = (item: HabitItem) => {
    if (item.isChoreLink) {
      navigate('community-chores', 'push');
    } else if (item.isCheckInLink) {
      navigate('daily-checkin', 'push');
    }
  };

  const renderHabitCard = (item: HabitItem) => {
    const isClickable = Boolean(item.isChoreLink || item.isCheckInLink);
    return (
      <div
        key={item.id}
        onClick={() => isClickable && handleCardClick(item)}
        className={`task-card bg-surface-container-lowest rounded-xl p-space-md shadow-card transition-all flex flex-col gap-2 relative overflow-hidden ${
          isClickable ? 'cursor-pointer hover:ring-1 hover:ring-secondary/40 active:scale-[0.99]' : ''
        }`}
      >
        {item.id === 'm1' && (
          <div className="absolute -top-10 -right-10 w-28 h-28 bg-on-tertiary-container/10 rounded-full blur-xl pointer-events-none" />
        )}
        <div className="flex items-start gap-3">
          <button
            type="button"
            aria-label={`Toggle ${item.title}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleHabit(item.id);
            }}
            className={`checkbox-btn mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-90 ${
              item.completed
                ? 'bg-secondary text-on-secondary shadow-sm'
                : 'bg-surface-container-high text-transparent'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] font-bold">check</span>
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4
                className={`font-title-md text-title-md truncate font-sans ${
                  item.completed
                    ? 'text-outline line-through'
                    : 'text-primary font-semibold'
                }`}
              >
                {item.title}
              </h4>
              <span
                className={`font-label-sm text-label-sm font-semibold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${
                  item.completed
                    ? 'bg-surface-container text-outline'
                    : item.category === 'coping' && item.id === 'c2'
                      ? 'bg-tertiary-fixed/60 text-on-tertiary-fixed-variant'
                      : item.id === 'm1'
                        ? 'bg-tertiary-fixed/60 text-on-tertiary-fixed-variant'
                        : 'bg-secondary-container/40 text-on-secondary-container'
                }`}
              >
                {item.id === 'm1' && (
                  <span className="material-symbols-outlined text-[12px]">military_tech</span>
                )}
                {item.badgeText}
              </span>
            </div>

            {item.subtitle && (
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                {item.subtitle}
              </p>
            )}

            <div
              className={`w-full bg-surface-container rounded-full overflow-hidden mt-2.5 ${
                item.id === 'm1' ? 'h-2' : 'h-1.5'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  item.id === 'm1'
                    ? 'bg-gradient-to-r from-secondary to-on-tertiary-container'
                    : item.id === 'c2'
                      ? 'bg-on-tertiary-container'
                      : item.completed
                        ? 'bg-secondary'
                        : 'bg-secondary/70'
                }`}
                style={{ width: `${item.progress}%` }}
              />
            </div>

            {item.hasCallBar && (
              <div className="mt-3 pt-2.5 flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary" />
                  <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                    Marcus is available
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showToast('Dialing Marcus D. (House Manager)...');
                  }}
                  className="inline-flex items-center gap-1 font-label-md text-label-md font-semibold text-on-primary bg-primary-container px-3 py-1.5 rounded-full shadow-sm hover:opacity-95 transition-opacity"
                >
                  <span className="material-symbols-outlined text-[14px]">call</span>
                  Tap to Call
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full bg-[#FAF8F5] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Top Ambient Banner & House Context */}
        <section className="px-margin pt-2 pb-space-sm flex flex-col gap-space-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Go back"
                onClick={() => navigate('approach-1-home', 'push_back')}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary active:scale-95 transition"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </button>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary inline-block animate-pulse" />
                Dry Ground • Creekside
              </span>
            </div>
            <span className="font-label-sm text-label-sm bg-secondary-container/60 text-on-secondary-container px-2.5 py-0.5 rounded-full font-semibold">
              Resident Portal
            </span>
          </div>
          <h1 className="font-headline-xl-mobile text-headline-xl-mobile text-primary tracking-tight mt-1">
            Goals &amp; Daily Action
          </h1>
          <p className="font-body-sm text-body-sm text-outline">
            One day at a time. Steady steps build firm foundation.
          </p>
        </section>

        {/* Overview Summary & Streak Card */}
        <section className="px-margin mb-space-md">
          <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-card relative overflow-hidden">
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-secondary-fixed/30 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider block">
                  Today&apos;s Focus
                </span>
                <h2 className="font-headline-md text-headline-md text-primary mt-0.5">
                  {completedCount} of {totalCount} completed{' '}
                  <span className="font-sans text-body-md text-secondary font-medium">
                    ({percent}%)
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-1.5 bg-tertiary-fixed/60 text-on-tertiary-fixed-variant px-2.5 py-1 rounded-full shadow-sm shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-[16px] text-on-tertiary-container">
                  local_fire_department
                </span>
                <span className="font-label-md text-label-md font-bold">14 Day Streak</span>
              </div>
            </div>

            <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden p-[1px]">
              <div
                className="bg-secondary h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-body-sm font-body-sm text-on-surface-variant pt-2">
              <span className="flex items-center gap-1.5 text-secondary">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                Morning routine completed smoothly
              </span>
              <span className="font-label-sm text-label-sm text-outline">
                {Math.max(0, totalCount - completedCount)} to go
              </span>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-surface-container flex items-center justify-between">
              <span className="text-[11px] text-on-surface-variant font-medium">
                Keep daily habits synced on your phone
              </span>
              <button
                type="button"
                onClick={() => openWorkspaceTab('tasks-contacts')}
                className="px-2.5 py-1 rounded-lg bg-primary-container text-on-primary text-[11px] font-bold cursor-pointer"
              >
                Sync Google Tasks
              </button>
            </div>
          </div>
        </section>

        {/* Filter Pills */}
        <section className="px-margin mb-space-lg overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 min-w-max py-1" id="filter-pill-group">
            {(
              [
                { id: 'all', label: 'All Goals' },
                { id: 'habits', label: 'Daily Habits' },
                { id: 'coping', label: 'Coping Strategies' },
                { id: 'milestones', label: 'Long-Term Milestones' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`filter-btn px-3.5 py-1.5 rounded-full font-label-md text-label-md font-semibold transition-all ${
                    active
                      ? 'bg-primary-container text-on-primary shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* CATEGORY 1: Daily Habits */}
        {(filter === 'all' || filter === 'habits') && (
          <section
            className="category-block px-margin mb-space-xl flex flex-col gap-space-sm"
            data-category="habits"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <h3 className="font-headline-md text-headline-md text-primary">Daily Habits</h3>
              </div>
              <span className="font-label-sm text-label-sm bg-secondary-fixed/50 text-on-secondary-fixed-variant px-2.5 py-0.5 rounded-full font-semibold">
                {habitsDoneCount} of {habitsList.length} Completed Today
              </span>
            </div>
            {habitsList.map(renderHabitCard)}
          </section>
        )}

        {/* CATEGORY 2: Coping Strategies & Triggers */}
        {(filter === 'all' || filter === 'coping') && (
          <section
            className="category-block px-margin mb-space-xl flex flex-col gap-space-sm"
            data-category="coping"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-on-tertiary-container" />
                <h3 className="font-headline-md text-headline-md text-primary">
                  Coping Strategies &amp; Triggers
                </h3>
              </div>
              <span className="font-label-sm text-label-sm bg-tertiary-fixed/70 text-on-tertiary-fixed-variant px-2.5 py-0.5 rounded-full font-semibold">
                Active Plan
              </span>
            </div>
            {copingList.map(renderHabitCard)}
          </section>
        )}

        {/* CATEGORY 3: Long-Term Recovery Milestones */}
        {(filter === 'all' || filter === 'milestones') && (
          <section
            className="category-block px-margin mb-space-xl flex flex-col gap-space-sm"
            data-category="milestones"
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                <h3 className="font-headline-md text-headline-md text-primary">
                  Long-Term Recovery Milestones
                </h3>
              </div>
              <span className="font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant px-2.5 py-0.5 rounded-full font-semibold">
                Future Growth
              </span>
            </div>
            {milestonesList.map(renderHabitCard)}
          </section>
        )}

        {/* Affirmation Footer Card */}
        <section className="px-margin mb-6">
          <div className="bg-surface-container-low rounded-xl p-space-md flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-[24px] shrink-0">
              spa
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant italic">
              &ldquo;Honesty, open-mindedness, and willingness are the indispensable keys to
              progress.&rdquo;
            </p>
          </div>
        </section>
      </div>

      {/* Floating Action Button */}
      <div className="absolute bottom-6 right-5 z-30">
        <button
          type="button"
          id="fab-add-goal"
          aria-label="Add recovery goal or habit"
          onClick={() => setShowAddModal(true)}
          className="w-14 h-14 rounded-full bg-primary-container text-on-primary shadow-elevated flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
        >
          <span className="material-symbols-outlined text-[28px]">add</span>
        </button>
      </div>

      {/* Add Goal Modal */}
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
              <h3 className="font-headline-md text-primary">Add Recovery Action</h3>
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
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Call Sponsor before 7 PM"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <div className="flex gap-2">
              {(['habits', 'coping', 'milestones'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewCategory(cat)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize ${
                    newCategory === cat
                      ? 'bg-primary-container text-white'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (!newTitle.trim()) return;
                addHabit(newTitle.trim(), newCategory);
                setNewTitle('');
                setShowAddModal(false);
              }}
              className="w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold"
            >
              Save to Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
