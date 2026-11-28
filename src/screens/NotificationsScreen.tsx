import React, { useState } from 'react';
import { IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { NotificationItem } from '../types';

type NotifFilter = 'All' | NotificationItem['category'];

export const NotificationsScreen: React.FC = () => {
  const {
    navigate,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    quietHoursEnabled,
    toggleQuietHours,
    showToast,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<NotifFilter>('All');
  const [showAgendaModal, setShowAgendaModal] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filtered = notifications.filter((n) =>
    activeFilter === 'All' ? true : n.category === activeFilter
  );
  const todayList = filtered.filter((n) => n.isToday);
  const earlierList = filtered.filter((n) => !n.isToday);

  const filterTabs: NotifFilter[] = [
    'All',
    'House Notices',
    'Milestones',
    'Peer Support',
    'Meetings',
  ];

  return (
    <div className="w-full h-full bg-[#FBF9F5] text-[#2D312E] flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="sand" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-[#FBF9F5]/95 backdrop-blur-md px-4 pt-1 pb-3 border-b border-[#E7E2D8]/60 shrink-0">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Go back"
            onClick={() => navigate('approach-1-home', 'push_back')}
            className="w-9 h-9 rounded-full bg-white border border-[#E7E2D8]/80 flex items-center justify-center text-[#1E3A2F] shadow-sm active:scale-95 transition-all"
          >
            <svg className="w-4 h-4 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="text-center">
            <h1 className="text-base font-bold text-[#1E3A2F] leading-snug">Notifications</h1>
            <p className="text-[11px] text-[#717772] tracking-tight">Dry Ground • Creekside House</p>
          </div>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center space-x-1 py-1.5 px-2.5 bg-[#E8EFEA]/70 border border-[#8FA89B]/30 rounded-full text-[#1E3A2F] text-xs font-medium hover:bg-[#E8EFEA] active:scale-95 transition-all"
          >
            <svg
              className="w-3.5 h-3.5 stroke-[2] text-[#4A6B5D]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[11px]">Mark read</span>
          </button>
        </div>

        {/* Filter Pills */}
        <nav
          aria-label="Notification filters"
          className="flex items-center space-x-2 overflow-x-auto no-scrollbar pt-3 -mx-4 px-4"
        >
          {filterTabs.map((tab) => {
            const active = activeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs transition flex items-center space-x-1.5 ${
                  active
                    ? 'font-semibold bg-[#1E3A2F] text-white shadow-sm'
                    : 'font-medium bg-white text-[#2D312E]/80 border border-[#E7E2D8] hover:bg-stone-50 active:scale-95'
                }`}
              >
                <span>{tab}</span>
                {tab === 'All' && unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#D97757] text-[10px] text-white flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content List */}
      <main className="flex-1 overflow-y-auto px-4 py-3 space-y-5 no-scrollbar pb-24">
        {todayList.length > 0 && (
          <section aria-labelledby="today-heading">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <h2
                className="text-[11px] font-bold tracking-wider uppercase text-[#717772]"
                id="today-heading"
              >
                Today
              </h2>
              <span className="text-[11px] font-medium text-[#D97757] bg-[#FAEDE9] px-2 py-0.5 rounded-full">
                {unreadCount} Unread
              </span>
            </div>

            <div className="space-y-3">
              {todayList.map((item) => {
                if (item.id === 'n1') {
                  return (
                    <article
                      key={item.id}
                      onClick={() => markNotificationRead(item.id)}
                      className="relative bg-white rounded-2xl p-4 border border-[#E7E2D8]/90 shadow-sm transition hover:shadow-md cursor-pointer"
                      data-purpose="notification-card"
                    >
                      {item.unread && (
                        <span className="absolute top-4 right-4 flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D97757] opacity-60" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D97757]" />
                        </span>
                      )}
                      <div className="flex items-start space-x-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] flex items-center justify-center shrink-0 text-[#1E3A2F] mt-0.5">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.8"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 pr-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D97757] bg-[#FAEDE9] px-1.5 py-0.5 rounded">
                              {item.tag}
                            </span>
                            <span className="text-[11px] text-[#717772]">{item.timeAgo}</span>
                          </div>
                          <h3 className="text-sm font-semibold text-[#1E3A2F] mt-1 leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#2D312E]/80 mt-1 leading-relaxed">
                            {item.body}
                          </p>
                          <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowAgendaModal(true);
                              }}
                              className="inline-flex items-center text-xs font-semibold text-[#1E3A2F] hover:text-[#4A6B5D] transition-colors"
                            >
                              <span>View Details &amp; Agenda</span>
                              <svg
                                className="w-3.5 h-3.5 ml-1 stroke-[2.2]"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                            <span className="text-[11px] text-[#717772]">{item.room}</span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                if (item.id === 'n2') {
                  return (
                    <article
                      key={item.id}
                      onClick={() => markNotificationRead(item.id)}
                      className="relative bg-white rounded-2xl p-4 border border-[#E7E2D8]/90 shadow-sm transition hover:shadow-md cursor-pointer"
                      data-purpose="notification-card"
                    >
                      {item.unread && (
                        <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-[#D97757]" />
                      )}
                      <div className="flex items-start space-x-3.5">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF6EE] border border-amber-200/60 flex items-center justify-center shrink-0 text-[#D97757] mt-0.5">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.8"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 pr-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4A6B5D] bg-[#E8EFEA] px-1.5 py-0.5 rounded">
                              {item.tag}
                            </span>
                            <span className="text-[11px] text-[#717772]">{item.timeAgo}</span>
                          </div>
                          <h3 className="text-sm font-semibold text-[#1E3A2F] mt-1 leading-snug">
                            6 Days to 30-Day Oak Milestone! 🌿
                          </h3>
                          <p className="text-xs text-[#2D312E]/80 mt-1 leading-relaxed">
                            Jordan, you are at{' '}
                            <strong className="text-[#1E3A2F] font-semibold">24 days clean</strong>{' '}
                            today. Your 30-day medallion coin presentation is scheduled for next
                            Tuesday&apos;s meeting.
                          </p>
                          <div className="mt-3 bg-[#FBF9F5] p-2.5 rounded-xl border border-[#E7E2D8]/60">
                            <div className="flex justify-between items-center text-[11px] mb-1">
                              <span className="font-medium text-[#1E3A2F]">
                                Progress to 30-Day Coin
                              </span>
                              <span className="font-bold text-[#1E3A2F]">24 / 30 Days (80%)</span>
                            </div>
                            <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                              <div className="h-full bg-[#4A6B5D] rounded-full w-[80%]" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }

                return (
                  <article
                    key={item.id}
                    onClick={() => markNotificationRead(item.id)}
                    className="relative bg-white rounded-2xl p-4 border border-[#E7E2D8]/90 shadow-sm transition hover:shadow-md cursor-pointer"
                    data-purpose="notification-card"
                  >
                    {item.unread && (
                      <span className="absolute top-4 right-4 h-2.5 w-2.5 rounded-full bg-[#D97757]" />
                    )}
                    <div className="flex items-start space-x-3.5">
                      <div className="relative shrink-0 mt-0.5">
                        <div className="w-10 h-10 rounded-xl bg-[#1E3A2F] text-white font-semibold text-xs flex items-center justify-center">
                          MD
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-600 border-2 border-white rounded-full flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              clipRule="evenodd"
                              d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7z"
                              fillRule="evenodd"
                            />
                          </svg>
                        </span>
                      </div>

                      <div className="flex-1 pr-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-600 bg-stone-100 px-1.5 py-0.5 rounded">
                            {item.tag}
                          </span>
                          <span className="text-[11px] text-[#717772]">{item.timeAgo}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-[#1E3A2F] mt-1 leading-snug">
                          {item.title}
                        </h3>
                        <div className="mt-1 p-2 bg-stone-50 rounded-lg border-l-2 border-[#4A6B5D] text-xs text-[#2D312E]/85 italic leading-relaxed">
                          {item.quote}
                        </div>
                        <div className="mt-3 flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationRead(item.id);
                              navigate('messaging', 'push');
                            }}
                            className="px-3 py-1.5 bg-[#1E3A2F] hover:bg-[#162F26] text-white text-xs font-semibold rounded-lg shadow-sm transition active:scale-95"
                          >
                            Reply to Marcus
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              showToast('Connecting direct line to Marcus D. (House Manager)...');
                            }}
                            className="px-3 py-1.5 bg-[#FBF9F5] hover:bg-stone-200/70 border border-[#E7E2D8] text-[#2D312E] text-xs font-medium rounded-lg transition"
                          >
                            Call Direct
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {earlierList.length > 0 && (
          <section aria-labelledby="earlier-heading" className="pt-2">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <h2
                className="text-[11px] font-bold tracking-wider uppercase text-[#717772]"
                id="earlier-heading"
              >
                Earlier This Week
              </h2>
              <span className="text-[11px] text-[#717772]">All caught up</span>
            </div>
            <div className="space-y-2.5">
              {earlierList.map((item) => {
                const iconWrap =
                  item.id === 'n4'
                    ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                    : item.id === 'n5'
                      ? 'bg-blue-50 border-blue-100 text-blue-700'
                      : 'bg-amber-50 border-amber-100 text-amber-700';

                return (
                  <article
                    key={item.id}
                    className="bg-white/80 rounded-2xl p-3.5 border border-[#E7E2D8]/60 transition hover:bg-white"
                    data-purpose="notification-card"
                  >
                    <div className="flex items-start space-x-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${iconWrap}`}
                      >
                        {item.id === 'n4' && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
                          </svg>
                        )}
                        {item.id === 'n5' && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              d="M8 17a2 2 0 100-4 2 2 0 000 4zm8 0a2 2 0 100-4 2 2 0 000 4zm-8-7h8m-8-3h8M4 5a2 2 0 012-2h12a2 2 0 012 2v10a3 3 0 01-3 3H7a3 3 0 01-3-3V5z"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.8"
                            />
                          </svg>
                        )}
                        {item.id === 'n6' && (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.8"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xs font-semibold text-[#2D312E] leading-snug">
                            {item.title}
                          </h3>
                          <span className="text-[10px] text-[#717772]">{item.timeAgo}</span>
                        </div>
                        <p className="text-[11px] text-[#717772] mt-0.5 leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Quiet Hours Helper */}
        <aside
          className="bg-[#F4EFE6] rounded-2xl p-3.5 border border-[#E7E2D8] flex items-center space-x-3"
          data-purpose="quiet-hours-card"
        >
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 text-[#4A6B5D] shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-xs font-semibold text-[#1E3A2F]">
              Quiet Hours: {quietHoursEnabled ? '10 PM – 7 AM' : 'Paused'}
            </p>
            <p className="text-[11px] text-[#717772] leading-tight mt-0.5">
              {quietHoursEnabled
                ? 'Non-critical house alerts are silenced during recovery rest.'
                : 'All house notices will chime immediately.'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleQuietHours}
            className="text-xs font-semibold text-[#1E3A2F] hover:underline shrink-0"
          >
            {quietHoursEnabled ? 'Edit' : 'Enable'}
          </button>
        </aside>
      </main>

      {/* Bottom Tab Bar */}
      <nav
        aria-label="Bottom Navigation"
        className="absolute bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#E7E2D8]/80 px-2 py-2 pb-4 flex justify-around items-center z-30 shadow-[0_-4px_18px_rgba(30,58,47,0.06)]"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-1-home', 'none');
          }}
          className="flex flex-col items-center justify-center w-14 py-1 text-[#717772] hover:text-[#1E3A2F] transition"
        >
          <svg className="w-5 h-5 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] font-medium mt-1">Home</span>
        </a>

        <a
          href="#growth"
          onClick={(e) => {
            e.preventDefault();
            navigate('life-goals', 'none');
          }}
          className="flex flex-col items-center justify-center w-14 py-1 text-[#717772] hover:text-[#1E3A2F] transition"
        >
          <svg className="w-5 h-5 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] font-medium mt-1">Growth</span>
        </a>

        <div className="relative -top-4 flex items-center justify-center">
          <button
            type="button"
            aria-label="Recovery Companion AI"
            onClick={() => navigate('approach-3-wellness', 'slide_up')}
            className="w-12 h-12 rounded-full bg-[#1E3A2F] text-white shadow-lg flex items-center justify-center hover:bg-[#162F26] active:scale-95 transition-transform border-4 border-[#FBF9F5]"
          >
            <svg className="w-5 h-5 text-amber-200" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </button>
        </div>

        <a
          href="#notifications"
          onClick={(e) => e.preventDefault()}
          className="flex flex-col items-center justify-center w-14 py-1 text-[#1E3A2F] relative"
        >
          <div className="relative">
            <svg className="w-5 h-5 stroke-[2.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#D97757] rounded-full" />
            )}
          </div>
          <span className="text-[10px] font-bold mt-1 text-[#1E3A2F]">Activity</span>
        </a>

        <a
          href="#community"
          onClick={(e) => {
            e.preventDefault();
            navigate('sponsors-directory', 'none');
          }}
          className="flex flex-col items-center justify-center w-14 py-1 text-[#717772] hover:text-[#1E3A2F] transition"
        >
          <svg className="w-5 h-5 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[10px] font-medium mt-1">Community</span>
        </a>
      </nav>

      {/* House Meeting Agenda Modal */}
      {showAgendaModal && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center p-3"
          onClick={() => setShowAgendaModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E3A2F]">
                Creekside House Meeting Agenda
              </h3>
              <button
                type="button"
                onClick={() => setShowAgendaModal(false)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-[#717772]">Tonight • 7:30 PM • Creekside Living Room (Room 1A)</p>
            <ul className="space-y-2 text-xs text-[#2D312E] bg-[#FBF9F5] p-3.5 rounded-xl border border-[#E7E2D8]">
              <li>1. Welcome &amp; Serenity Prayer</li>
              <li>2. Weekly Chore Rotation &amp; Kitchen Inspection</li>
              <li>3. Upcoming 30-Day Oak Medallion Celebration (Jordan D.)</li>
              <li>4. Weekend Transit Passes &amp; Curfew Check-Ins</li>
            </ul>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAgendaModal(false);
                  navigate('community-chores', 'push');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#1E3A2F] text-white text-xs font-semibold"
              >
                Check House Chores
              </button>
              <button
                type="button"
                onClick={() => setShowAgendaModal(false)}
                className="px-4 py-2.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
