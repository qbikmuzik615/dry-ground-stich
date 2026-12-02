import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CHORE_STEPS,
  INITIAL_HABITS,
  INITIAL_LIFE_GOALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_THREADS,
  SCREENS_META,
} from '../data/mockData';
import {
  ChatThread,
  ChoreStep,
  CurfewMusterEntry,
  GameScoreRecord,
  HabitItem,
  HouseAnnouncementItem,
  LifeGoalCardData,
  NotificationItem,
  ResidentRequestItem,
  ScreenId,
  TransitionType,
  UaScreenEntry,
  WorkspaceExportRecord,
  WorkspaceTabId,
} from '../types';
import {
  saveCheckInToFirestore,
  saveCurfewLogToFirestore,
  saveGameScoreToFirestore,
  saveMeetingAttendanceToFirestore,
  saveResidentRequestToFirestore,
  saveUaScreenToFirestore,
  saveWorkspaceExportToFirestore,
  subscribeUserCurfewLogs,
  subscribeUserGameScores,
  subscribeUserUaScreens,
  subscribeWorkspaceExports,
  syncUserProfileToFirestore,
  updateCurfewStatusInFirestore,
} from '../lib/firestoreSync';
import type { AttendanceEntry } from '../utils/recoveryLogic';
import { useAuth } from './AuthContext';

export interface CheckInRecord {
  moodIndex: number;
  moodIntensity: number;
  urgeLevel: string;
  journalText: string;
  aiReflection?: string;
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
  workspaceTab: WorkspaceTabId;
  setWorkspaceTab: (tab: WorkspaceTabId) => void;
  openWorkspaceTab: (tab: WorkspaceTabId) => void;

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

  weeklyAnswers: Record<number, string>;
  updateWeeklyAnswer: (questionIndex: number, answer: string) => void;

  attendanceLogs: AttendanceEntry[];
  logAttendance: (entry: {
    fellowship: string;
    meetingName: string;
    address: string;
    chairInitials: string;
  }) => void;

  residentRequests: ResidentRequestItem[];
  submitRequest: (req: {
    house: string;
    category: ResidentRequestItem['category'];
    subject: string;
    details: string;
    confidential: boolean;
  }) => void;
  updateRequestStatus: (id: string, status: ResidentRequestItem['status']) => void;

  announcements: HouseAnnouncementItem[];
  publishAnnouncement: (house: string, title: string, body: string) => void;

  completedHowToSteps: number[];
  toggleHowToStep: (stepNumber: number) => void;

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

  curfewLogs: CurfewMusterEntry[];
  logCurfewCheckIn: (entry: Omit<CurfewMusterEntry, 'id' | 'initials'>) => void;
  verifyCurfewEntry: (id: string) => void;

  uaScreens: UaScreenEntry[];
  recordUaScreen: (entry: Omit<UaScreenEntry, 'id' | 'initials' | 'loggedAt'>) => void;

  workspaceExports: WorkspaceExportRecord[];
  recordWorkspaceExport: (record: Omit<WorkspaceExportRecord, 'id' | 'createdAtLabel'>) => void;

  gameScores: GameScoreRecord[];
  recordGameScore: (record: Omit<GameScoreRecord, 'id' | 'createdAtLabel'>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = 'dry_ground_recovery_state_v2';

interface PersistedState {
  rulesSigned: boolean;
  signatureName: string;
  rulesAgreed: boolean;
  habits: HabitItem[];
  lifeGoals: LifeGoalCardData[];
  choreSteps: ChoreStep[];
  checkIn: CheckInRecord;
  weeklyAnswers: Record<number, string>;
  attendanceLogs: AttendanceEntry[];
  residentRequests: ResidentRequestItem[];
  announcements: HouseAnnouncementItem[];
  completedHowToSteps: number[];
  notifications: NotificationItem[];
  quietHoursEnabled: boolean;
  threads: ChatThread[];
  requestedSponsors: string[];
  bookmarkedAudio: string[];
  downloadedAudio: string[];
  curfewLogs: CurfewMusterEntry[];
  uaScreens: UaScreenEntry[];
  workspaceExports: WorkspaceExportRecord[];
  gameScores: GameScoreRecord[];
}

const DEFAULT_CHECKIN: CheckInRecord = {
  moodIndex: 2,
  moodIntensity: 3,
  urgeLevel: 'None',
  journalText:
    'Today was solid. Went to the 12:00 meeting at Last Stop Club and had coffee with my sponsor afterwards. Talked through fear in Step 4. Feeling lighter tonight, and grateful for the quiet atmosphere here at Creekside.',
  lastSavedAt: '9:38 PM',
  submittedToday: false,
};

const INITIAL_ATTENDANCE: AttendanceEntry[] = [
  {
    id: 'att-1',
    fellowship: 'NA',
    meetingName: 'NA — Recovery Together',
    address: '890 Thompson Ln, Nashville, TN 37211',
    chairInitials: 'M.T.',
    verified: true,
    attendedAt: 'Mon • 7:30 PM',
  },
  {
    id: 'att-2',
    fellowship: 'AA',
    meetingName: 'AA — Last Stop Club (Mid-day Break)',
    address: '2122 Utopia Ave, Nashville, TN 37211',
    chairInitials: 'D.K.',
    verified: true,
    attendedAt: 'Tue • 12:00 PM',
  },
  {
    id: 'att-3',
    fellowship: 'NA',
    meetingName: 'NA — New Freedom Group (Antioch)',
    address: '5260 Hickory Hollow Pkwy, Antioch, TN 37013',
    chairInitials: 'R.W.',
    verified: true,
    attendedAt: 'Wed • 7:00 PM',
  },
  {
    id: 'att-4',
    fellowship: 'AA',
    meetingName: 'AA — 202 Friendship House',
    address: '202 23rd Ave N, Nashville, TN 37203',
    chairInitials: '',
    verified: false,
    attendedAt: 'Thu • 6:00 PM (Pending Chair Sign)',
  },
];

const INITIAL_REQUESTS: ResidentRequestItem[] = [
  {
    id: 'req-101',
    house: 'Creekside',
    category: 'pass',
    subject: 'Saturday Afternoon Family Dinner Pass',
    details: 'Requesting pass from 2:00 PM to 8:30 PM to visit mom in Murfreesboro. Will return before curfew.',
    confidential: false,
    status: 'in_review',
    createdAt: 'Today, 1:15 PM',
  },
  {
    id: 'req-102',
    house: 'Whitaker',
    category: 'grievance',
    subject: 'Quiet hours noise after 10:30 PM',
    details: 'Confidential note for house manager regarding TV volume in common room on weeknights.',
    confidential: true,
    status: 'open',
    createdAt: 'Yesterday, 9:40 PM',
  },
  {
    id: 'req-103',
    house: 'Creekside',
    category: 'maintenance',
    subject: 'Kitchen sink sprayer low pressure',
    details: 'The side sprayer at the Creekside kitchen sink leaks slightly when squeezed.',
    confidential: false,
    status: 'resolved',
    createdAt: '2 days ago',
  },
];

const INITIAL_ANNOUNCEMENTS: HouseAnnouncementItem[] = [
  {
    id: 'ann-1',
    house: 'All Houses',
    title: 'Weekly House Meeting & Meeting Sheets Due',
    body: 'Sunday house meeting starts promptly at 7:00 PM. Please bring signed attendance sheets (5 meetings/wk for <12 months).',
    createdAt: 'Today, 9:00 AM',
  },
  {
    id: 'ann-2',
    house: 'Creekside',
    title: 'WeGo Journey Pass Sign-Up Drive',
    body: 'Southeast Library is hosting Journey Pass registration this Thursday 1–4 PM. Bring your ID and SNAP notice.',
    createdAt: 'Yesterday',
  },
];

const INITIAL_CURFEW_LOGS: CurfewMusterEntry[] = [
  {
    id: 'seed-curfew-1',
    residentName: 'D. Vance',
    initials: 'DV',
    house: 'Creekside',
    roomBed: 'Room 201 • Bed A (Upper)',
    cleanDays: 89,
    checkInTime: 'Pending (~22:15 Est.)',
    method: 'Geo-Fence ETA Ping',
    status: 'excused_pass',
    notes: 'Shift overtime approved until 22:30 at Nashville logistics hub.',
    verifiedBy: 'M. Thorne',
  },
  {
    id: 'seed-curfew-2',
    residentName: 'Jordan Davis',
    initials: 'JD',
    house: 'Creekside',
    roomBed: 'Room 102 • Bed A',
    cleanDays: 47,
    checkInTime: '20:45 CST',
    method: 'Keycard QR Scan',
    status: 'verified_present',
    notes: 'Returned from Last Stop Club meeting.',
    verifiedBy: 'M. Thorne',
  },
  {
    id: 'seed-curfew-3',
    residentName: 'Marcus Hayes',
    initials: 'MH',
    house: 'Whitaker',
    roomBed: 'Room 104 • Bed B',
    cleanDays: 142,
    checkInTime: '21:10 CST',
    method: 'Keycard QR Scan',
    status: 'verified_present',
    notes: 'Checked in ahead of 10:00 PM curfew.',
    verifiedBy: 'M. Thorne',
  },
  {
    id: 'seed-curfew-4',
    residentName: 'Tyler Brooks',
    initials: 'TB',
    house: 'Benzing',
    roomBed: 'Room 108 • Bed A',
    cleanDays: 64,
    checkInTime: '21:22 CST',
    method: 'Manager Visual',
    status: 'verified_present',
    notes: 'Evening chore verified.',
    verifiedBy: 'M. Thorne',
  },
];

const INITIAL_UA_SCREENS: UaScreenEntry[] = [
  {
    id: 'seed-ua-1',
    residentName: 'Jordan Davis',
    initials: 'JD',
    house: 'Creekside',
    panelType: '12-Panel + FEN + EtG',
    specimenTempF: 97.6,
    result: 'cleared_negative',
    staffInitials: 'MT',
    loggedAt: '8:15 PM',
    notes: 'All 12 strips negative; temp strip verified in range (90–100°F).',
  },
  {
    id: 'seed-ua-2',
    residentName: 'Marcus Hayes',
    initials: 'MH',
    house: 'Whitaker',
    panelType: '12-Panel + FEN + EtG',
    specimenTempF: 97.2,
    result: 'cleared_negative',
    staffInitials: 'MT',
    loggedAt: '8:40 PM',
    notes: 'Randomized weekly screen cleared.',
  },
  {
    id: 'seed-ua-3',
    residentName: 'D. Vance',
    initials: 'DV',
    house: 'Creekside',
    panelType: '12-Panel + FEN + EtG',
    specimenTempF: 97.0,
    result: 'pending_specimen',
    staffInitials: 'MT',
    loggedAt: 'Scheduled 22:20',
    notes: 'Scheduled upon arrival from approved overtime shift.',
  },
];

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
        weeklyAnswers: parsed.weeklyAnswers ?? {},
        attendanceLogs: parsed.attendanceLogs ?? INITIAL_ATTENDANCE,
        residentRequests: parsed.residentRequests ?? INITIAL_REQUESTS,
        announcements: parsed.announcements ?? INITIAL_ANNOUNCEMENTS,
        completedHowToSteps: parsed.completedHowToSteps ?? [1, 3, 5],
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        quietHoursEnabled: parsed.quietHoursEnabled ?? true,
        threads: parsed.threads ?? INITIAL_THREADS,
        requestedSponsors: parsed.requestedSponsors ?? [],
        bookmarkedAudio: parsed.bookmarkedAudio ?? ['hero-step1'],
        downloadedAudio: parsed.downloadedAudio ?? ['hero-step1', 'a1', 'a5'],
        curfewLogs: parsed.curfewLogs ?? INITIAL_CURFEW_LOGS,
        uaScreens: parsed.uaScreens ?? INITIAL_UA_SCREENS,
        workspaceExports: parsed.workspaceExports ?? [],
        gameScores: parsed.gameScores ?? [],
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
    weeklyAnswers: {},
    attendanceLogs: INITIAL_ATTENDANCE,
    residentRequests: INITIAL_REQUESTS,
    announcements: INITIAL_ANNOUNCEMENTS,
    completedHowToSteps: [1, 3, 5],
    notifications: INITIAL_NOTIFICATIONS,
    quietHoursEnabled: true,
    threads: INITIAL_THREADS,
    requestedSponsors: [],
    bookmarkedAudio: ['hero-step1'],
    downloadedAudio: ['hero-step1', 'a1', 'a5'],
    curfewLogs: INITIAL_CURFEW_LOGS,
    uaScreens: INITIAL_UA_SCREENS,
    workspaceExports: [],
    gameScores: [],
  };
}

function getInitialScreen(): ScreenId {
  try {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('screen');
    if (requested && SCREENS_META.some((s) => s.id === requested)) {
      return requested as ScreenId;
    }
  } catch {
    // ignore URL errors
  }
  return 'approach-1-home';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, apiFetch } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<ScreenId>(getInitialScreen);
  const [transition, setTransition] = useState<TransitionType>('none');
  const [history, setHistory] = useState<ScreenId[]>(() => [getInitialScreen()]);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTabId>('meet-calendar');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  // Hydrate resident records from Cloud SQL when signed in with Google
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{
      user?: { rulesSigned?: boolean; signatureName?: string };
      attendance?: Array<{
        id: number;
        fellowship: string;
        meetingName: string;
        address: string;
        chairInitials: string;
        verified: boolean;
        attendedAt: string;
      }>;
      requests?: Array<{
        id: number;
        house: string;
        category: string;
        subject: string;
        details: string;
        confidential: boolean;
        status: string;
        createdAt: string;
      }>;
      announcements?: Array<{
        id: number;
        house: string;
        title: string;
        body: string;
        createdAt: string;
      }>;
      habits?: Array<{ habitKey: string; completed: boolean }>;
    }>('/api/resident/sync')
      .then((data) => {
        if (!active || !data) return;
        setState((prev) => {
          const nextHabits =
            data.habits && data.habits.length > 0
              ? prev.habits.map((h) => {
                  const found = data.habits?.find((dbH) => dbH.habitKey === h.id);
                  return found
                    ? { ...h, completed: found.completed, progress: found.completed ? 100 : 25 }
                    : h;
                })
              : prev.habits;

          const dbAttendance: AttendanceEntry[] =
            data.attendance && data.attendance.length > 0
              ? data.attendance.map((a) => ({
                  id: `db-att-${a.id}`,
                  fellowship: a.fellowship,
                  meetingName: a.meetingName,
                  address: a.address,
                  chairInitials: a.chairInitials,
                  verified: a.verified,
                  attendedAt: new Date(a.attendedAt).toLocaleString([], {
                    weekday: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  }),
                }))
              : prev.attendanceLogs;

          const dbRequests: ResidentRequestItem[] =
            data.requests && data.requests.length > 0
              ? data.requests.map((r) => ({
                  id: String(r.id),
                  house: r.house,
                  category: (['grievance', 'maintenance', 'pass', 'ride', 'feedback'].includes(
                    r.category
                  )
                    ? r.category
                    : 'feedback') as ResidentRequestItem['category'],
                  subject: r.subject,
                  details: r.details,
                  confidential: r.confidential,
                  status: (['open', 'in_review', 'resolved'].includes(r.status)
                    ? r.status
                    : 'open') as ResidentRequestItem['status'],
                  createdAt: new Date(r.createdAt).toLocaleDateString(),
                }))
              : prev.residentRequests;

          const dbAnnouncements: HouseAnnouncementItem[] =
            data.announcements && data.announcements.length > 0
              ? data.announcements.map((a) => ({
                  id: `db-ann-${a.id}`,
                  house: a.house,
                  title: a.title,
                  body: a.body,
                  createdAt: new Date(a.createdAt).toLocaleDateString(),
                }))
              : prev.announcements;

          return {
            ...prev,
            rulesSigned: data.user?.rulesSigned ?? prev.rulesSigned,
            signatureName: data.user?.signatureName || prev.signatureName,
            habits: nextHabits,
            attendanceLogs: dbAttendance,
            residentRequests: dbRequests,
            announcements: dbAnnouncements,
          };
        });
      })
      .catch(() => {
        // Keep local state if cloud sync fails temporarily
      });
    return () => {
      active = false;
    };
  }, [user, apiFetch]);

  // Attach real-time Firestore listeners only when authenticated
  useEffect(() => {
    if (!user) return;
    void syncUserProfileToFirestore({
      uid: user.uid,
      displayName: user.displayName || state.signatureName || 'Jordan Davis',
      email: user.email,
      house: 'Creekside',
      rulesSigned: state.rulesSigned,
      signatureName: state.signatureName,
    }).catch(() => {});

    const unsubCurfew = subscribeUserCurfewLogs(user.uid, (remoteLogs) => {
      if (remoteLogs.length === 0) return;
      setState((prev) => {
        const remoteIds = new Set(remoteLogs.map((r) => r.id));
        const seedOnly = prev.curfewLogs.filter((c) => c.id.startsWith('seed-') && !remoteIds.has(c.id));
        return { ...prev, curfewLogs: [...remoteLogs, ...seedOnly] };
      });
    });

    const unsubUa = subscribeUserUaScreens(user.uid, (remoteUa) => {
      if (remoteUa.length === 0) return;
      setState((prev) => {
        const remoteIds = new Set(remoteUa.map((r) => r.id));
        const seedOnly = prev.uaScreens.filter((u) => u.id.startsWith('seed-') && !remoteIds.has(u.id));
        return { ...prev, uaScreens: [...remoteUa, ...seedOnly] };
      });
    });

    const unsubExports = subscribeWorkspaceExports(user.uid, (remoteExports) => {
      setState((prev) => ({ ...prev, workspaceExports: remoteExports }));
    });

    const unsubGameScores = subscribeUserGameScores(user.uid, (remoteScores) => {
      if (remoteScores.length === 0) return;
      setState((prev) => ({ ...prev, gameScores: remoteScores }));
    });

    return () => {
      unsubCurfew();
      unsubUa();
      unsubExports();
      unsubGameScores();
    };
  }, [user]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const navigate = useCallback((screen: ScreenId, trans: TransitionType = 'push') => {
    setTransition(trans);
    setCurrentScreen(screen);
    setHistory((prev) => (prev[prev.length - 1] === screen ? prev : [...prev.slice(-14), screen]));
  }, []);

  const goBack = useCallback((fallback: ScreenId = 'approach-1-home') => {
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
  }, []);

  const resetNavigation = useCallback(() => {
    setTransition('none');
    setCurrentScreen('approach-1-home');
    setHistory(['approach-1-home']);
  }, []);

  const openWorkspaceTab = useCallback(
    (tab: WorkspaceTabId) => {
      setWorkspaceTab(tab);
      navigate('workspace-sync', 'push');
    },
    [navigate]
  );

  const setSignatureName = (v: string) => setState((s) => ({ ...s, signatureName: v }));
  const setRulesAgreed = (v: boolean) => setState((s) => ({ ...s, rulesAgreed: v }));

  const completeRulesSigning = () => {
    const signedName = state.signatureName.trim() || 'Jordan Davis';
    setState((s) => ({ ...s, rulesSigned: true, signatureName: signedName }));
    showToast('House Rules & Agreement electronically signed');
    if (user) {
      apiFetch('/api/resident/rules-sign', {
        method: 'POST',
        body: JSON.stringify({ signatureName: signedName }),
      }).catch(() => {});
      void syncUserProfileToFirestore({
        uid: user.uid,
        displayName: user.displayName || signedName,
        email: user.email,
        house: 'Creekside',
        rulesSigned: true,
        signatureName: signedName,
      }).catch(() => {});
    }
  };

  const toggleHabit = (id: string) => {
    let targetHabit: HabitItem | undefined;
    setState((s) => ({
      ...s,
      habits: s.habits.map((h) => {
        if (h.id !== id) return h;
        const nextCompleted = !h.completed;
        targetHabit = { ...h, completed: nextCompleted, progress: nextCompleted ? 100 : 25 };
        return targetHabit;
      }),
    }));
    if (user && targetHabit) {
      apiFetch('/api/resident/habits', {
        method: 'POST',
        body: JSON.stringify({
          habitKey: targetHabit.id,
          title: targetHabit.title,
          category: targetHabit.category,
          completed: targetHabit.completed,
        }),
      }).catch(() => {});
    }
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
    if (user) {
      apiFetch('/api/resident/habits', {
        method: 'POST',
        body: JSON.stringify({
          habitKey: newItem.id,
          title: newItem.title,
          category: newItem.category,
          completed: false,
        }),
      }).catch(() => {});
    }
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
          ? {
              ...g,
              walkDaysDone: Math.min(7, (g.walkDaysDone ?? 5) + 1),
              dueLabel: `${Math.min(7, (g.walkDaysDone ?? 5) + 1)} / 7 Days`,
            }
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
        {
          id: `st-${Date.now()}`,
          label: 'First milestone check-in with House Manager',
          done: false,
          tag: 'Pending',
        },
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
    const snapshot = state.checkIn;
    const weeklyJson = JSON.stringify(state.weeklyAnswers);
    setState((s) => ({
      ...s,
      checkIn: { ...s.checkIn, submittedToday: true },
    }));
    showToast('Check-in saved privately to your recovery record');
    if (user) {
      apiFetch('/api/resident/checkins', {
        method: 'POST',
        body: JSON.stringify({
          moodIndex: snapshot.moodIndex,
          moodIntensity: snapshot.moodIntensity,
          urgeLevel: snapshot.urgeLevel,
          journalText: snapshot.journalText,
          weeklyAnswersJson: weeklyJson,
          aiReflection: snapshot.aiReflection || '',
        }),
      }).catch(() => {});
      void saveCheckInToFirestore({
        uid: user.uid,
        moodIndex: snapshot.moodIndex,
        moodIntensity: snapshot.moodIntensity,
        urgeLevel: snapshot.urgeLevel,
        journalText: snapshot.journalText,
      }).catch(() => {});
    }
  };

  const updateWeeklyAnswer = (questionIndex: number, answer: string) => {
    setState((s) => ({
      ...s,
      weeklyAnswers: { ...s.weeklyAnswers, [questionIndex]: answer },
    }));
  };

  const logAttendance = (entry: {
    fellowship: string;
    meetingName: string;
    address: string;
    chairInitials: string;
  }) => {
    const cleanInitials = entry.chairInitials.trim();
    const newEntry: AttendanceEntry = {
      id: `att-${Date.now()}`,
      fellowship: entry.fellowship,
      meetingName: entry.meetingName,
      address: entry.address,
      chairInitials: cleanInitials,
      verified: cleanInitials.length > 0,
      attendedAt: `Today • ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`,
    };
    setState((s) => ({
      ...s,
      attendanceLogs: [newEntry, ...s.attendanceLogs],
    }));
    showToast(
      cleanInitials
        ? `Attendance verified (${cleanInitials}) & logged toward your 5/week goal`
        : 'Meeting self-logged — add chair initials to verify'
    );
    if (user) {
      apiFetch('/api/resident/attendance', {
        method: 'POST',
        body: JSON.stringify(entry),
      }).catch(() => {});
      void saveMeetingAttendanceToFirestore({
        uid: user.uid,
        fellowship: entry.fellowship,
        meetingName: entry.meetingName,
        address: entry.address,
        chairInitials: cleanInitials,
        verified: cleanInitials.length > 0,
        attendedAtLabel: newEntry.attendedAt,
      }).catch(() => {});
    }
  };

  const submitRequest = (req: {
    house: string;
    category: ResidentRequestItem['category'];
    subject: string;
    details: string;
    confidential: boolean;
  }) => {
    const newReq: ResidentRequestItem = {
      id: `req-${Date.now()}`,
      house: req.house,
      category: req.category,
      subject: req.subject.trim(),
      details: req.details.trim(),
      confidential: req.confidential,
      status: 'open',
      createdAt: 'Just now',
    };
    setState((s) => ({
      ...s,
      residentRequests: [newReq, ...s.residentRequests],
    }));
    showToast(
      req.category === 'grievance'
        ? 'Confidential grievance submitted to house leadership'
        : 'Request submitted to your House Manager'
    );
    if (user) {
      apiFetch<{ request?: { id: number } }>('/api/resident/requests', {
        method: 'POST',
        body: JSON.stringify(req),
      })
        .then((res) => {
          if (res?.request?.id) {
            setState((s) => ({
              ...s,
              residentRequests: s.residentRequests.map((item) =>
                item.id === newReq.id ? { ...item, id: String(res.request!.id) } : item
              ),
            }));
          }
        })
        .catch(() => {});
      void saveResidentRequestToFirestore({
        uid: user.uid,
        house: req.house,
        category: req.category,
        subject: req.subject,
        details: req.details,
        confidential: req.confidential,
      }).catch(() => {});
    }
  };

  const updateRequestStatus = (id: string, status: ResidentRequestItem['status']) => {
    setState((s) => ({
      ...s,
      residentRequests: s.residentRequests.map((r) => (r.id === id ? { ...r, status } : r)),
    }));
    showToast(`Request marked as ${status.replace('_', ' ')}`);
    const numericId = Number(id);
    if (user && Number.isInteger(numericId)) {
      apiFetch(`/api/admin/requests/${numericId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
  };

  const publishAnnouncement = (house: string, title: string, body: string) => {
    const item: HouseAnnouncementItem = {
      id: `ann-${Date.now()}`,
      house,
      title: title.trim(),
      body: body.trim(),
      createdAt: 'Just now',
    };
    setState((s) => ({
      ...s,
      announcements: [item, ...s.announcements],
      notifications: [
        {
          id: `n-ann-${Date.now()}`,
          category: 'House Notices',
          title: `${house}: ${title.trim()}`,
          body: body.trim(),
          timeAgo: 'Just now',
          unread: true,
          isToday: true,
          tag: 'House Announcement',
        },
        ...s.notifications,
      ],
    }));
    showToast(`Announcement published to ${house}`);
    if (user) {
      apiFetch('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({ house, title: title.trim(), body: body.trim() }),
      }).catch(() => {});
    }
  };

  const toggleHowToStep = (stepNumber: number) => {
    setState((s) => {
      const exists = s.completedHowToSteps.includes(stepNumber);
      return {
        ...s,
        completedHowToSteps: exists
          ? s.completedHowToSteps.filter((n) => n !== stepNumber)
          : [...s.completedHowToSteps, stepNumber],
      };
    });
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
              messages: [
                ...t.messages,
                { id: `msg-${Date.now()}`, sender: 'me', text, time: now },
              ],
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

  const logCurfewCheckIn = (entry: Omit<CurfewMusterEntry, 'id' | 'initials'>) => {
    const initials =
      entry.residentName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('') || 'DG';
    const localId = `curfew-local-${Date.now()}`;
    const newItem: CurfewMusterEntry = {
      ...entry,
      id: localId,
      initials,
      verifiedBy: user?.displayName || 'M. Thorne',
    };
    setState((s) => ({ ...s, curfewLogs: [newItem, ...s.curfewLogs] }));
    showToast(`Curfew check-in logged for ${entry.residentName}`);
    if (user) {
      void saveCurfewLogToFirestore(user.uid, entry).catch(() => {});
    }
  };

  const verifyCurfewEntry = (id: string) => {
    const nowTime = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} CST`;
    let target: CurfewMusterEntry | undefined;
    setState((s) => ({
      ...s,
      curfewLogs: s.curfewLogs.map((c) => {
        if (c.id !== id) return c;
        target = {
          ...c,
          status: 'verified_present',
          checkInTime: nowTime,
          method: 'Manager Visual',
          verifiedBy: user?.displayName || 'M. Thorne',
        };
        return target;
      }),
    }));
    showToast('Curfew arrival verified & anchored to muster log');
    if (user && target && !id.startsWith('seed-') && !id.startsWith('curfew-local-')) {
      void updateCurfewStatusInFirestore(id, {
        checkInTime: nowTime,
        method: 'Manager Visual',
        status: 'verified_present',
        notes: target.notes,
      }).catch(() => {});
    }
  };

  const recordUaScreen = (entry: Omit<UaScreenEntry, 'id' | 'initials' | 'loggedAt'>) => {
    const initials =
      entry.residentName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('') || 'DG';
    const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const newItem: UaScreenEntry = {
      ...entry,
      id: `ua-local-${Date.now()}`,
      initials,
      loggedAt: nowTime,
    };
    setState((s) => ({ ...s, uaScreens: [newItem, ...s.uaScreens] }));
    showToast(`12-Panel UA screen recorded for ${entry.residentName}`);
    if (user) {
      void saveUaScreenToFirestore(user.uid, entry).catch(() => {});
    }
  };

  const recordWorkspaceExport = (
    record: Omit<WorkspaceExportRecord, 'id' | 'createdAtLabel'>
  ) => {
    const newRecord: WorkspaceExportRecord = {
      ...record,
      id: `exp-local-${Date.now()}`,
      createdAtLabel: 'Just now',
    };
    setState((s) => ({
      ...s,
      workspaceExports: [newRecord, ...s.workspaceExports.slice(0, 19)],
    }));
    if (user) {
      void saveWorkspaceExportToFirestore(user.uid, record).catch(() => {});
    }
  };

  const recordGameScore = useCallback(
    (record: Omit<GameScoreRecord, 'id' | 'createdAtLabel'>) => {
      const newRecord: GameScoreRecord = {
        ...record,
        id: `game-local-${Date.now()}`,
        createdAtLabel: 'Just now',
      };
      setState((s) => ({
        ...s,
        gameScores: [newRecord, ...s.gameScores]
          .sort((a, b) => b.score - a.score)
          .slice(0, 20),
      }));
      if (user) {
        void saveGameScoreToFirestore(user.uid, record).catch(() => {});
      }
    },
    [user]
  );

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        transition,
        history,
        navigate,
        goBack,
        resetNavigation,
        workspaceTab,
        setWorkspaceTab,
        openWorkspaceTab,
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
        weeklyAnswers: state.weeklyAnswers,
        updateWeeklyAnswer,
        attendanceLogs: state.attendanceLogs,
        logAttendance,
        residentRequests: state.residentRequests,
        submitRequest,
        updateRequestStatus,
        announcements: state.announcements,
        publishAnnouncement,
        completedHowToSteps: state.completedHowToSteps,
        toggleHowToStep,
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
        curfewLogs: state.curfewLogs,
        logCurfewCheckIn,
        verifyCurfewEntry,
        uaScreens: state.uaScreens,
        recordUaScreen,
        workspaceExports: state.workspaceExports,
        recordWorkspaceExport,
        gameScores: state.gameScores,
        recordGameScore,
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
