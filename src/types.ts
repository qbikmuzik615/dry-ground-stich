export type ScreenId =
  | 'approach-1-home'
  | 'resident-home'
  | 'approach-2-focused'
  | 'approach-3-wellness'
  | 'ai-coach'
  | 'resources-guide'
  | 'requests-feedback'
  | 'admin-dashboard'
  | 'curfew-ua-ops'
  | 'workspace-sync'
  | 'life-goals'
  | 'intake-rules'
  | 'notifications'
  | 'daily-checkin'
  | 'goals-habits'
  | 'sponsors-directory'
  | 'meetings-finder'
  | 'media-library'
  | 'messaging'
  | 'community-chores'
  | 'calendar-view'
  | 'reports-finance'
  | 'steadfast-game';

export type UserRole = 'resident' | 'house_manager' | 'admin';

export type AppThemeMode = 'clean-light' | 'modern-dark' | 'wellness-earth';

export interface ManagedResidentRecord {
  id: string;
  formResponseId?: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  venmoHandle: string;
  house: 'Creekside' | 'Whitaker' | 'Benzing';
  bedNumber: string;
  cleanDate: string;
  fellowship: 'NA' | 'AA' | 'CA' | 'SMART';
  emergencyContact: string;
  employmentNotes: string;
  rulesSigned: boolean;
  status: 'Active' | 'Intake' | 'Alumni';
  meetingsThisWeek: number;
  meetingsRequired: number;
  weeklyRate: number;
  balanceDue: number;
  lastPaymentDate: string;
  lastPaymentMethod: 'Venmo' | 'Cash App' | 'Zelle' | 'Check' | 'Card';
  source: 'in_app' | 'google_forms';
  intakeSubmittedAt: string;
}

export interface PaymentTransaction {
  id: string;
  residentId: string;
  residentName: string;
  house: 'Creekside' | 'Whitaker' | 'Benzing';
  amount: number;
  method: 'Venmo' | 'Cash App' | 'Zelle' | 'Check' | 'Card';
  referenceCode: string;
  status: 'paid' | 'pending' | 'overdue';
  periodLabel: string;
  recordedAt: string;
  receiptSentVia: Array<'in_app' | 'sms' | 'gmail'>;
}

export type TransitionType = 'push' | 'push_back' | 'slide_up' | 'none';

export interface ScreenMeta {
  id: ScreenId;
  title: string;
  shortTitle: string;
  category:
    | 'Home Dashboards'
    | 'AI & Recovery'
    | 'House & Intake'
    | 'Community & Support'
    | 'Staff Operations';
  theme: 'dark' | 'light' | 'earth' | 'slate';
}

export interface ResidentRequestItem {
  id: string;
  house: string;
  category: 'grievance' | 'maintenance' | 'pass' | 'ride' | 'feedback';
  subject: string;
  details: string;
  confidential: boolean;
  status: 'open' | 'in_review' | 'resolved';
  createdAt: string;
}

export interface HouseAnnouncementItem {
  id: string;
  house: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface HabitItem {
  id: string;
  category: 'habits' | 'coping' | 'milestones';
  title: string;
  badgeText: string;
  subtitle?: string;
  progress: number;
  completed: boolean;
  isChoreLink?: boolean;
  isCheckInLink?: boolean;
  hasCallBar?: boolean;
}

export interface LifeGoalSubtask {
  id: string;
  label: string;
  done: boolean;
  tag?: string;
}

export interface LifeGoalCardData {
  id: string;
  category: 'health' | 'career' | 'spirit';
  categoryLabel: string;
  title: string;
  dueLabel: string;
  progressLabel: string;
  subtasks: LifeGoalSubtask[];
  hasWalkButton?: boolean;
  walkDaysDone?: number;
  completedBanner?: string;
  sponsorNote?: string;
}

export interface ChoreStep {
  id: string;
  label: string;
  done: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  name: string;
  role: string;
  badge: string;
  category: 'sponsors' | 'house';
  avatar?: string;
  initials: string;
  lastMessage: string;
  timeAgo: string;
  metaLabel: string;
  unreadCount: number;
  online: boolean;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  category: 'House Notices' | 'Milestones' | 'Peer Support' | 'Meetings';
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  isToday: boolean;
  tag?: string;
  room?: string;
  progressPercent?: number;
  progressText?: string;
  quote?: string;
  hasMarcusActions?: boolean;
}

export interface AudioTrack {
  id: string;
  category: 'Speaker Tapes' | 'Guided Meditations' | '12-Step Guides' | 'Devotionals & Faith' | 'House Workshops';
  badge: string;
  title: string;
  speaker: string;
  durationSec: number;
  durationLabel: string;
  listenedPercent: number;
  playsLabel?: string;
  hasWorkbook?: boolean;
  artworkVariant: 'emblem' | 'river' | 'journal' | 'sanctuary' | 'sunrise';
  notesSummary: string;
}

export interface CurfewMusterEntry {
  id: string;
  residentName: string;
  initials: string;
  house: 'Creekside' | 'Whitaker' | 'Benzing';
  roomBed: string;
  cleanDays: number;
  checkInTime: string;
  method: 'Keycard QR Scan' | 'Manager Visual' | 'Geo-Fence ETA Ping' | 'Approved Pass';
  status: 'pending' | 'excused_pass' | 'verified_present';
  notes: string;
  verifiedBy?: string;
}

export interface UaScreenEntry {
  id: string;
  residentName: string;
  initials: string;
  house: 'Creekside' | 'Whitaker' | 'Benzing';
  panelType: string;
  specimenTempF: number;
  result: 'pending_specimen' | 'cleared_negative' | 'presumptive_lab_sent' | 'lab_confirmed';
  staffInitials: string;
  loggedAt: string;
  notes: string;
}

export type WorkspaceTabId =
  | 'meet-calendar'
  | 'chat-rides'
  | 'intake-forms'
  | 'docs-gmail'
  | 'tasks-contacts'
  | 'sheets-drive';

export type WorkspaceProvider =
  | 'google_sheets'
  | 'google_drive'
  | 'google_docs'
  | 'google_forms'
  | 'google_meet'
  | 'gmail'
  | 'google_calendar'
  | 'google_tasks'
  | 'google_chat'
  | 'google_contacts';

export interface WorkspaceExportRecord {
  id: string;
  provider: WorkspaceProvider;
  fileId: string;
  fileName: string;
  webViewLink: string;
  exportType: string;
  rowCount: number;
  createdAtLabel: string;
}

export interface GameScoreRecord {
  id: string;
  score: number;
  lanterns: number;
  hazardsCalmed: number;
  milestoneLabel: string;
  outcome: 'VICTORY' | 'GAME_OVER';
  createdAtLabel: string;
}
