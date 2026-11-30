import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('Jordan Davis'),
  role: text('role').notNull().default('resident'),
  house: text('house').notNull().default('Creekside'),
  cleanDate: text('clean_date').notNull().default('2026-10-18'),
  rulesSigned: boolean('rules_signed').notNull().default(false),
  signatureName: text('signature_name').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const checkIns = pgTable('check_ins', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  moodIndex: integer('mood_index').notNull().default(2),
  moodIntensity: integer('mood_intensity').notNull().default(3),
  urgeLevel: text('urge_level').notNull().default('None'),
  journalText: text('journal_text').notNull().default(''),
  weeklyAnswersJson: text('weekly_answers_json').notNull().default('{}'),
  aiReflection: text('ai_reflection').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const meetingAttendance = pgTable('meeting_attendance', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  fellowship: text('fellowship').notNull(),
  meetingName: text('meeting_name').notNull(),
  address: text('address').notNull().default('Nashville, TN'),
  chairInitials: text('chair_initials').notNull().default(''),
  verified: boolean('verified').notNull().default(false),
  attendedAt: timestamp('attended_at').defaultNow().notNull(),
});

export const residentRequests = pgTable('resident_requests', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  house: text('house').notNull().default('Creekside'),
  category: text('category').notNull(),
  subject: text('subject').notNull(),
  details: text('details').notNull(),
  confidential: boolean('confidential').notNull().default(false),
  status: text('status').notNull().default('open'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const habitsProgress = pgTable('habits_progress', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  habitKey: text('habit_key').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default('habits'),
  completed: boolean('completed').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const houseAnnouncements = pgTable('house_announcements', {
  id: serial('id').primaryKey(),
  authorUid: text('author_uid').notNull(),
  house: text('house').notNull().default('All Houses'),
  title: text('title').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  checkIns: many(checkIns),
  meetingAttendance: many(meetingAttendance),
  residentRequests: many(residentRequests),
  habitsProgress: many(habitsProgress),
}));

export const checkInsRelations = relations(checkIns, ({ one }) => ({
  user: one(users, {
    fields: [checkIns.userId],
    references: [users.id],
  }),
}));

export const meetingAttendanceRelations = relations(meetingAttendance, ({ one }) => ({
  user: one(users, {
    fields: [meetingAttendance.userId],
    references: [users.id],
  }),
}));

export const residentRequestsRelations = relations(residentRequests, ({ one }) => ({
  user: one(users, {
    fields: [residentRequests.userId],
    references: [users.id],
  }),
}));

export const habitsProgressRelations = relations(habitsProgress, ({ one }) => ({
  user: one(users, {
    fields: [habitsProgress.userId],
    references: [users.id],
  }),
}));
