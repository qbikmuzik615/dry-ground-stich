import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CHORE_STEPS,
  INITIAL_HABITS,
  INITIAL_LIFE_GOALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_THREADS,
} from '../data/mockData';
import {
  ChatThread,
  ChoreStep,
  HabitItem,
  LifeGoalCardData,
  NotificationItem,
  ScreenId,
  TransitionType,
} from '../types';

interface CheckInRecord {
  moodIndex: number;
  moodIntensity: number;
  urgeLevel: string;
  journalText: string;
  lastSavedAt: string;
  submittedToday: boolean;
}

interface AppContextValue {
  currentScreen: ScreenId;
  transition: TransitionType;
  history: ScreenId[];
  navigate: (screen: ScreenId, transition?: TransitionType) => void;
  goBack: (fallback?: ScreenId) => void;
  resetNavigation: () => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Resident domain state
  rulesSigned: boolean;
  signatureName: string;
  rulesAgreed: boolean;
  setSignatureName: (v: string) => void;
  setRulesAgreed: (v: boolean) => void;
  completeRulesSigning: () => void;

  habits: HabitItem[];
  toggleHabit: (id: string) => void;
  addHabit: (title: string, category: HabitItem['category']) => void;

  lifeGoals: LifeGoalCardData[];
  toggleLifeGoalSubtask: (goalId: string, subtaskId: string) => void;
  logWalkToday: () => void;
  addLifeGoal: (title: string, category: LifeGoalCardData['category']) => void;

  choreSteps: ChoreStep[];
  toggleChoreStep: (id: string) => void;
  toggleAllChores: () => void;

  checkIn: CheckInRecord;
  updateCheckIn: (patch: Partial<CheckInRecord>) => void;
  submitCheckIn: () => void;

  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  quietHoursEnabled: boolean;
  toggleQuietHours: () => void;

  threads: ChatThread[];
  sendMessageToThread: (threadId: string, text: string) => void;

  requestedSponsors: string[];
  toggleSponsorRequest: (id: string, name: string) => void;

  bookmarkedAudio: string[];
  downloadedAudio: string[];
  toggleAudioBookmark: (id: string) => void;
  toggleAudioDownload: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = 'dry_ground_recovery_state_v1';

interface PersistedState {
  rulesSigned: boolean;
  signatureName: string;
  rulesAgreed: boolean;
  habits: HabitItem[];
  lifeGoals: LifeGoalCardData[];
  choreSteps: ChoreStep[];
  checkIn: CheckInRecord;
  notifications: NotificationItem[];
  quietHoursEnabled: boolean;
  threads: ChatThread[];
  requestedSponsors: string[];
  bookmarkedAudio: string[];
  downloadedAudio: string[];
}

const DEFAULT_CHECKIN: CheckInRecord = {
  moodIndex: 2,
  moodIntensity: 3,
  urgeLevel: 'None',
  journalText:
    'Today was solid. Went to the 12:00 meeting at Midtown and had coffee with my sponsor afterwards. Talked through fear in Step 4. Feeling lighter tonight, and grateful for the quiet atmosphere here at Creekside.',
  lastSavedAt: '9:38 PM',
  submittedToday: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        rulesSigned: parsed.rulesSigned ?? false,
        signatureName: parsed.signatureName ?? 'Jordan Davis',
        rulesAgreed: parsed.rulesAgreed ?? true,
        habits: parsed.habits ?? INITIAL_HABITS,
        lifeGoals: parsed.lifeGoals ?? INITIAL_LIFE_GOALS,
        choreSteps: parsed.choreSteps ?? INITIAL_CHORE_STEPS,
        checkIn: parsed.checkIn ?? DEFAULT_CHECKIN,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        quietHoursEnabled: parsed.quietHoursEnabled ?? true,
        threads: parsed.threads ?? INITIAL_THREADS,
        requestedSponsors: parsed.requestedSponsors ?? [],
        bookmarkedAudio: parsed.bookmarkedAudio ?? ['hero-step1'],
        downloadedAudio: parsed.downloadedAudio ?? ['hero-step1', 'a1', 'a5'],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    rulesSigned: false,
    signatureName: 'Jordan Davis',
    rulesAgreed: true,
    habits: INITIAL_HABITS,
    lifeGoals: INITIAL_LIFE_GOALS,
    choreSteps: INITIAL_CHORE_STEPS,
    checkIn: DEFAULT_CHECKIN,
    notifications: INITIAL_NOTIFICATIONS,
    quietHoursEnabled: true,
    threads: INITIAL_THREADS,
    requestedSponsors: [],
    bookmarkedAudio: ['hero-step1'],
    downloadedAudio: ['hero-step1', 'a1', 'a5'],
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial Screen per Prototype Navigation Spec: Approach 1: Modern & Immersive - Resident Home
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('approach-1-home');
  const [transition, setTransition] = useState<TransitionType>('none');
  const [history, setHistory] = useState<ScreenId[]>(['approach-1-home']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const navigate = useCallback((screen: ScreenId, trans: TransitionType = 'push') => {
    setTransition(trans);
    setCurrentScreen(screen);
    setHistory((prev) => (prev[prev.length - 1] === screen ? prev : [...prev.slice(-14), screen]));
  }, []);

  const goBack = useCallback(
    (fallback: ScreenId = 'approach-1-home') => {
      setTransition('push_back');
      setHistory((prev) => {
        if (prev.length > 1) {
          const next = prev.slice(0, -1);
          setCurrentScreen(next[next.length - 1]);
          return next;
        }
        setCurrentScreen(fallback);
        return [fallback];
      });
    },
    []
  );

  const resetNavigation = useCallback(() => {
    setTransition('none');
    setCurrentScreen('approach-1-home');
    setHistory(['approach-1-home']);
  }, []);

  const setSignatureName = (v: string) =>
    setState((s) => ({ ...s, signatureName: v }));

  const setRulesAgreed = (v: boolean) =>
    setState((s) => ({ ...s, rulesAgreed: v }));

  const completeRulesSigning = () => {
    setState((s) => ({ ...s, rulesSigned: true }));
    showToast('House Rules & Agreement electronically signed');
  };

  const toggleHabit = (id: string) => {
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) =>
        h.id === id
          ? { ...h, completed: !h.completed, progress: !h.completed ? 100 : 25 }
          : h
      ),
    }));
  };

  const addHabit = (title: string, category: HabitItem['category']) => {
    const newItem: HabitItem = {
      id: `custom-${Date.now()}`,
      category,
      title,
      badgeText: category === 'habits' ? 'Daily Goal' : category === 'coping' ? 'Coping Plan' : 'Milestone',
      progress: 0,
      completed: false,
    };
    setState((s) => ({ ...s, habits: [newItem, ...s.habits] }));
    showToast(`Added "${title}" to your recovery plan`);
  };

  const toggleLifeGoalSubtask = (goalId: string, subtaskId: string) => {
    setState((s) => ({
      ...s,
      lifeGoals: s.lifeGoals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              subtasks: g.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, done: !st.done } : st
              ),
            }
          : g
      ),
    }));
  };

  const logWalkToday = () => {
    setState((s) => ({
      ...s,
      lifeGoals: s.lifeGoals.map((g) =>
        g.id === 'lg2'
          ? { ...g, walkDaysDone: Math.min(7, (g.walkDaysDone ?? 5) + 1), dueLabel: `${Math.min(7, (g.walkDaysDone ?? 5) + 1)} / 7 Days` }
          : g
      ),
    }));
    showToast('Morning walk logged (+1 day)');
  };

  const addLifeGoal = (title: string, category: LifeGoalCardData['category']) => {
    const labelMap = {
      health: 'Health & Sobriety',
      career: 'Career & Purpose',
      spirit: 'Mindfulness & Spirit',
    };
    const newGoal: LifeGoalCardData = {
      id: `lg-${Date.now()}`,
      category,
      categoryLabel: labelMap[category],
      title,
      dueLabel: 'This Week',
      progressLabel: 'Weekly Progress',
      subtasks: [
        { id: `st-${Date.now()}`, label: 'First milestone check-in with House Manager', done: false, tag: 'Pending' },
      ],
    };
    setState((s) => ({ ...s, lifeGoals: [newGoal, ...s.lifeGoals] }));
    showToast(`Added "${title}" to Life Goals`);
  };

  const toggleChoreStep = (id: string) => {
    setState((s) => ({
      ...s,
      choreSteps: s.choreSteps.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
    }));
  };

  const toggleAllChores = () => {
    setState((s) => {
      const allDone = s.choreSteps.every((c) => c.done);
      return {
        ...s,
        choreSteps: s.choreSteps.map((c) => ({ ...c, done: !allDone })),
      };
    });
  };

  const updateCheckIn = (patch: Partial<CheckInRecord>) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setState((s) => ({
      ...s,
      checkIn: { ...s.checkIn, ...patch, lastSavedAt: timeStr },
    }));
  };

  const submitCheckIn = () => {
    setState((s) => ({
      ...s,
      checkIn: { ...s.checkIn, submittedToday: true },
    }));
    showToast('Evening check-in logged toward your weekly commitment');
  };

  const markAllNotificationsRead = () => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, unread: false })),
    }));
    showToast('All notifications marked as read');
  };

  const markNotificationRead = (id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  };

  const toggleQuietHours = () => {
    setState((s) => {
      const next = !s.quietHoursEnabled;
      showToast(next ? 'Quiet Hours enabled (10 PM – 7 AM)' : 'Quiet Hours paused');
      return { ...s, quietHoursEnabled: next };
    });
  };

  const sendMessageToThread = (threadId: string, text: string) => {
    const now = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setState((s) => ({
      ...s,
      threads: s.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: text,
              timeAgo: 'Just now',
              unreadCount: 0,
              messages: [...t.messages, { id: `msg-${Date.now()}`, sender: 'me', text, time: now }],
            }
          : t
      ),
    }));
    showToast('Message delivered securely');
  };

  const toggleSponsorRequest = (id: string, name: string) => {
    setState((s) => {
      const exists = s.requestedSponsors.includes(id);
      if (exists) return s;
      showToast(`Request sent to ${name}. Your house manager was notified.`);
      return { ...s, requestedSponsors: [...s.requestedSponsors, id] };
    });
  };

  const toggleAudioBookmark = (id: string) => {
    setState((s) => {
      const exists = s.bookmarkedAudio.includes(id);
      showToast(exists ? 'Removed from saved bookmarks' : 'Saved to your audio bookmarks');
      return {
        ...s,
        bookmarkedAudio: exists
          ? s.bookmarkedAudio.filter((x) => x !== id)
          : [...s.bookmarkedAudio, id],
      };
    });
  };

  const toggleAudioDownload = (id: string) => {
    setState((s) => {
      const exists = s.downloadedAudio.includes(id);
      showToast(exists ? 'Removed offline download' : 'Saved for offline listening');
      return {
        ...s,
        downloadedAudio: exists
          ? s.downloadedAudio.filter((x) => x !== id)
          : [...s.downloadedAudio, id],
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        transition,
        history,
        navigate,
        goBack,
        resetNavigation,
        toastMessage,
        showToast,
        rulesSigned: state.rulesSigned,
        signatureName: state.signatureName,
        rulesAgreed: state.rulesAgreed,
        setSignatureName,
        setRulesAgreed,
        completeRulesSigning,
        habits: state.habits,
        toggleHabit,
        addHabit,
        lifeGoals: state.lifeGoals,
        toggleLifeGoalSubtask,
        logWalkToday,
        addLifeGoal,
        choreSteps: state.choreSteps,
        toggleChoreStep,
        toggleAllChores,
        checkIn: state.checkIn,
        updateCheckIn,
        submitCheckIn,
        notifications: state.notifications,
        markAllNotificationsRead,
        markNotificationRead,
        quietHoursEnabled: state.quietHoursEnabled,
        toggleQuietHours,
        threads: state.threads,
        sendMessageToThread,
        requestedSponsors: state.requestedSponsors,
        toggleSponsorRequest,
        bookmarkedAudio: state.bookmarkedAudio,
        downloadedAudio: state.downloadedAudio,
        toggleAudioBookmark,
        toggleAudioDownload,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
