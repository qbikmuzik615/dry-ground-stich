export type ScreenId =
  | 'approach-1-home'
  | 'resident-home'
  | 'approach-2-focused'
  | 'approach-3-wellness'
  | 'ai-coach'
  | 'resources-guide'
  | 'requests-feedback'
  | 'admin-dashboard'
  | 'life-goals'
  | 'intake-rules'
  | 'notifications'
  | 'daily-checkin'
  | 'goals-habits'
  | 'sponsors-directory'
  | 'meetings-finder'
  | 'media-library'
  | 'messaging'
  | 'community-chores';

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
