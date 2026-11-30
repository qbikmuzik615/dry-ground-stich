import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  checkIns,
  habitsProgress,
  houseAnnouncements,
  meetingAttendance,
  residentRequests,
  users,
} from './schema.ts';

const ADMIN_EMAILS = new Set(['pj.ehsani@gmail.com']);

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string
) {
  try {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const defaultRole = ADMIN_EMAILS.has(normalizedEmail) ? 'admin' : 'resident';
    const safeName = (displayName || email.split('@')[0] || 'Resident').slice(0, 100);

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail || `${uid}@dryground.local`,
        displayName: safeName,
        role: defaultRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail || `${uid}@dryground.local`,
          displayName: safeName,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Unable to sync resident profile.', { cause: error });
  }
}

export async function getResidentSyncData(uid: string) {
  try {
    const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const user = userRows[0];
    if (!user) return null;

    const [recentCheckIns, attendanceRows, requestRows, habitRows, announcements] =
      await Promise.all([
        db
          .select()
          .from(checkIns)
          .where(eq(checkIns.userId, user.id))
          .orderBy(desc(checkIns.createdAt))
          .limit(5),
        db
          .select()
          .from(meetingAttendance)
          .where(eq(meetingAttendance.userId, user.id))
          .orderBy(desc(meetingAttendance.attendedAt))
          .limit(20),
        db
          .select()
          .from(residentRequests)
          .where(eq(residentRequests.userId, user.id))
          .orderBy(desc(residentRequests.createdAt))
          .limit(20),
        db
          .select()
          .from(habitsProgress)
          .where(eq(habitsProgress.userId, user.id)),
        db
          .select()
          .from(houseAnnouncements)
          .orderBy(desc(houseAnnouncements.createdAt))
          .limit(10),
      ]);

    return {
      user,
      checkIns: recentCheckIns,
      attendance: attendanceRows,
      requests: requestRows,
      habits: habitRows,
      announcements,
    };
  } catch (error) {
    console.error('Database error in getResidentSyncData:', error);
    throw new Error('Unable to load resident records.', { cause: error });
  }
}

export async function saveRulesSignature(uid: string, signatureName: string) {
  try {
    const result = await db
      .update(users)
      .set({
        rulesSigned: true,
        signatureName: signatureName.trim().slice(0, 120),
      })
      .where(eq(users.uid, uid))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database error in saveRulesSignature:', error);
    throw new Error('Unable to record handbook signature.', { cause: error });
  }
}

export async function createCheckInRecord(
  userId: number,
  payload: {
    moodIndex: number;
    moodIntensity: number;
    urgeLevel: string;
    journalText: string;
    weeklyAnswersJson?: string;
    aiReflection?: string;
  }
) {
  try {
    const result = await db
      .insert(checkIns)
      .values({
        userId,
        moodIndex: payload.moodIndex,
        moodIntensity: payload.moodIntensity,
        urgeLevel: payload.urgeLevel.slice(0, 32),
        journalText: payload.journalText.slice(0, 4000),
        weeklyAnswersJson: (payload.weeklyAnswersJson ?? '{}').slice(0, 8000),
        aiReflection: (payload.aiReflection ?? '').slice(0, 2000),
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createCheckInRecord:', error);
    throw new Error('Unable to save daily check-in.', { cause: error });
  }
}

export async function createMeetingAttendanceRecord(
  userId: number,
  payload: {
    fellowship: string;
    meetingName: string;
    address: string;
    chairInitials: string;
  }
) {
  try {
    const result = await db
      .insert(meetingAttendance)
      .values({
        userId,
        fellowship: payload.fellowship.slice(0, 24),
        meetingName: payload.meetingName.slice(0, 180),
        address: payload.address.slice(0, 220),
        chairInitials: payload.chairInitials.slice(0, 24),
        verified: false,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createMeetingAttendanceRecord:', error);
    throw new Error('Unable to log meeting attendance.', { cause: error });
  }
}

export async function createResidentRequestRecord(
  userId: number,
  payload: {
    house: string;
    category: string;
    subject: string;
    details: string;
    confidential: boolean;
  }
) {
  try {
    const result = await db
      .insert(residentRequests)
      .values({
        userId,
        house: payload.house.slice(0, 40),
        category: payload.category.slice(0, 32),
        subject: payload.subject.slice(0, 160),
        details: payload.details.slice(0, 2500),
        confidential: payload.confidential,
        status: 'open',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createResidentRequestRecord:', error);
    throw new Error('Unable to submit resident request.', { cause: error });
  }
}

export async function upsertHabitRecord(
  userId: number,
  payload: { habitKey: string; title: string; category: string; completed: boolean }
) {
  try {
    const existing = await db
      .select()
      .from(habitsProgress)
      .where(
        and(
          eq(habitsProgress.userId, userId),
          eq(habitsProgress.habitKey, payload.habitKey)
        )
      )
      .limit(1);

    if (existing[0]) {
      const updated = await db
        .update(habitsProgress)
        .set({
          completed: payload.completed,
          title: payload.title.slice(0, 160),
          updatedAt: new Date(),
        })
        .where(eq(habitsProgress.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(habitsProgress)
      .values({
        userId,
        habitKey: payload.habitKey.slice(0, 64),
        title: payload.title.slice(0, 160),
        category: payload.category.slice(0, 32),
        completed: payload.completed,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database error in upsertHabitRecord:', error);
    throw new Error('Unable to update habit state.', { cause: error });
  }
}

export async function getAdminOverviewRecords() {
  try {
    // Privacy boundary: NEVER include checkIns.journalText in admin operational analytics
    const [allUsers, allRequests, allAttendance, announcements] = await Promise.all([
      db
        .select({
          id: users.id,
          displayName: users.displayName,
          house: users.house,
          role: users.role,
          cleanDate: users.cleanDate,
          rulesSigned: users.rulesSigned,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(50),
      db
        .select()
        .from(residentRequests)
        .orderBy(desc(residentRequests.createdAt))
        .limit(30),
      db
        .select()
        .from(meetingAttendance)
        .orderBy(desc(meetingAttendance.attendedAt))
        .limit(30),
      db
        .select()
        .from(houseAnnouncements)
        .orderBy(desc(houseAnnouncements.createdAt))
        .limit(15),
    ]);

    return {
      residents: allUsers,
      requests: allRequests,
      attendance: allAttendance,
      announcements,
    };
  } catch (error) {
    console.error('Database error in getAdminOverviewRecords:', error);
    throw new Error('Unable to load house overview records.', { cause: error });
  }
}

export async function createHouseAnnouncement(
  authorUid: string,
  payload: { house: string; title: string; body: string }
) {
  try {
    const result = await db
      .insert(houseAnnouncements)
      .values({
        authorUid,
        house: payload.house.slice(0, 40),
        title: payload.title.slice(0, 160),
        body: payload.body.slice(0, 1500),
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database error in createHouseAnnouncement:', error);
    throw new Error('Unable to publish announcement.', { cause: error });
  }
}

export async function updateRequestStatus(requestId: number, status: string) {
  try {
    const result = await db
      .update(residentRequests)
      .set({ status: status.slice(0, 24) })
      .where(eq(residentRequests.id, requestId))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database error in updateRequestStatus:', error);
    throw new Error('Unable to update request status.', { cause: error });
  }
}
