import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrorHandler';
import type {
  CurfewMusterEntry,
  GameScoreRecord,
  ResidentRequestItem,
  UaScreenEntry,
  WorkspaceExportRecord,
} from '../types';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (
    parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'DG'
  );
}

export async function syncUserProfileToFirestore(params: {
  uid: string;
  displayName: string;
  email?: string | null;
  house?: 'Creekside' | 'Whitaker' | 'Benzing' | 'All Houses';
  rulesSigned: boolean;
  signatureName: string;
}): Promise<void> {
  const docPath = `users/${params.uid}`;
  const ref = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: params.uid,
        displayName: (params.displayName || 'Jordan Davis').slice(0, 120),
        ...(params.email ? { email: params.email.slice(0, 200) } : {}),
        house: params.house ?? 'Creekside',
        rulesSigned: params.rulesSigned,
        signatureName: (params.signatureName || 'Jordan Davis').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: (params.displayName || 'Jordan Davis').slice(0, 120),
        house: params.house ?? 'Creekside',
        rulesSigned: params.rulesSigned,
        signatureName: (params.signatureName || 'Jordan Davis').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function saveCheckInToFirestore(params: {
  uid: string;
  moodIndex: number;
  moodIntensity: number;
  urgeLevel: string;
  journalText: string;
}): Promise<void> {
  const id = makeSafeId('chk');
  const path = `checkIns/${id}`;
  const validUrge = ['None', 'Mild', 'Moderate', 'Strong'].includes(params.urgeLevel)
    ? params.urgeLevel
    : 'None';
  try {
    await setDoc(doc(db, 'checkIns', id), {
      userId: params.uid,
      moodIndex: Math.min(4, Math.max(0, Number(params.moodIndex) || 0)),
      moodIntensity: Math.min(5, Math.max(1, Number(params.moodIntensity) || 3)),
      urgeLevel: validUrge,
      journalText: (params.journalText || '').slice(0, 4000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveMeetingAttendanceToFirestore(params: {
  uid: string;
  fellowship: string;
  meetingName: string;
  address: string;
  chairInitials: string;
  verified: boolean;
  attendedAtLabel: string;
}): Promise<void> {
  const id = makeSafeId('att');
  const path = `meetingAttendance/${id}`;
  const validFellowship = ['NA', 'AA', 'CA', 'SMART'].includes(params.fellowship)
    ? params.fellowship
    : 'NA';
  try {
    await setDoc(doc(db, 'meetingAttendance', id), {
      userId: params.uid,
      fellowship: validFellowship,
      meetingName: params.meetingName.trim().slice(0, 160) || 'Recovery Meeting',
      address: params.address.trim().slice(0, 240) || 'Nashville, TN',
      chairInitials: params.chairInitials.trim().slice(0, 16),
      verified: Boolean(params.verified),
      attendedAtLabel: params.attendedAtLabel.trim().slice(0, 80) || 'Today',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveResidentRequestToFirestore(params: {
  uid: string;
  house: string;
  category: ResidentRequestItem['category'];
  subject: string;
  details: string;
  confidential: boolean;
}): Promise<void> {
  const id = makeSafeId('req');
  const path = `residentRequests/${id}`;
  const validHouse = ['Creekside', 'Whitaker', 'Benzing'].includes(params.house)
    ? params.house
    : 'Creekside';
  try {
    await setDoc(doc(db, 'residentRequests', id), {
      userId: params.uid,
      house: validHouse,
      category: params.category,
      subject: params.subject.trim().slice(0, 160),
      details: params.details.trim().slice(0, 2000),
      confidential: Boolean(params.confidential),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveCurfewLogToFirestore(
  uid: string,
  entry: Omit<CurfewMusterEntry, 'id' | 'initials'>
): Promise<string> {
  const id = makeSafeId('curfew');
  const path = `curfewLogs/${id}`;
  try {
    await setDoc(doc(db, 'curfewLogs', id), {
      createdBy: uid,
      residentName: entry.residentName.trim().slice(0, 120),
      house: entry.house,
      roomBed: entry.roomBed.trim().slice(0, 80),
      cleanDays: Math.max(0, Math.min(36500, Number(entry.cleanDays) || 0)),
      checkInTime: entry.checkInTime.trim().slice(0, 60),
      method: entry.method,
      status: entry.status,
      notes: entry.notes.trim().slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCurfewStatusInFirestore(
  logId: string,
  patch: {
    checkInTime: string;
    method: CurfewMusterEntry['method'];
    status: CurfewMusterEntry['status'];
    notes: string;
  }
): Promise<void> {
  const path = `curfewLogs/${logId}`;
  try {
    await updateDoc(doc(db, 'curfewLogs', logId), {
      checkInTime: patch.checkInTime.trim().slice(0, 60),
      method: patch.method,
      status: patch.status,
      notes: patch.notes.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUaScreenToFirestore(
  uid: string,
  entry: Omit<UaScreenEntry, 'id' | 'initials' | 'loggedAt'>
): Promise<string> {
  const id = makeSafeId('ua');
  const path = `uaScreens/${id}`;
  try {
    await setDoc(doc(db, 'uaScreens', id), {
      createdBy: uid,
      residentName: entry.residentName.trim().slice(0, 120),
      house: entry.house,
      panelType: entry.panelType.trim().slice(0, 80),
      specimenTempF: Math.max(85, Math.min(105, Number(entry.specimenTempF) || 97.4)),
      result: entry.result,
      staffInitials: entry.staffInitials.trim().slice(0, 16) || 'MT',
      notes: entry.notes.trim().slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveWorkspaceExportToFirestore(
  uid: string,
  record: Omit<WorkspaceExportRecord, 'id' | 'createdAtLabel'>
): Promise<string> {
  const id = makeSafeId('exp');
  const path = `workspaceExports/${id}`;
  try {
    await setDoc(doc(db, 'workspaceExports', id), {
      userId: uid,
      provider: record.provider,
      fileId: record.fileId.slice(0, 200),
      fileName: record.fileName.slice(0, 200),
      webViewLink: record.webViewLink.slice(0, 500),
      exportType: record.exportType.slice(0, 80),
      rowCount: Math.max(0, Math.min(100000, Number(record.rowCount) || 0)),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserCurfewLogs(
  uid: string,
  onData: (entries: CurfewMusterEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'curfewLogs'), where('createdBy', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CurfewMusterEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          residentName: String(data.residentName || ''),
          initials: initialsFromName(String(data.residentName || '')),
          house: (['Creekside', 'Whitaker', 'Benzing'].includes(data.house)
            ? data.house
            : 'Creekside') as CurfewMusterEntry['house'],
          roomBed: String(data.roomBed || 'Room 101'),
          cleanDays: Number(data.cleanDays || 0),
          checkInTime: String(data.checkInTime || 'Pending'),
          method: (data.method || 'Manager Visual') as CurfewMusterEntry['method'],
          status: (data.status || 'pending') as CurfewMusterEntry['status'],
          notes: String(data.notes || ''),
          verifiedBy: 'M. Thorne',
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'curfewLogs');
    }
  );
}

export function subscribeUserUaScreens(
  uid: string,
  onData: (entries: UaScreenEntry[]) => void
): Unsubscribe {
  const q = query(collection(db, 'uaScreens'), where('createdBy', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: UaScreenEntry[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdDate =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
            : 'Synced';
        return {
          id: d.id,
          residentName: String(data.residentName || ''),
          initials: initialsFromName(String(data.residentName || '')),
          house: (['Creekside', 'Whitaker', 'Benzing'].includes(data.house)
            ? data.house
            : 'Creekside') as UaScreenEntry['house'],
          panelType: String(data.panelType || '12-Panel + FEN + EtG'),
          specimenTempF: Number(data.specimenTempF || 97.2),
          result: (data.result || 'pending_specimen') as UaScreenEntry['result'],
          staffInitials: String(data.staffInitials || 'MT'),
          loggedAt: createdDate,
          notes: String(data.notes || ''),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'uaScreens');
    }
  );
}

export function subscribeWorkspaceExports(
  uid: string,
  onData: (records: WorkspaceExportRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'workspaceExports'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: WorkspaceExportRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdDate =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })
            : 'Just now';
        const validProviders: WorkspaceExportRecord['provider'][] = [
          'google_sheets',
          'google_drive',
          'google_docs',
          'google_forms',
          'google_meet',
          'gmail',
          'google_calendar',
          'google_tasks',
          'google_chat',
          'google_contacts',
        ];
        const provider = validProviders.includes(data.provider)
          ? (data.provider as WorkspaceExportRecord['provider'])
          : 'google_drive';
        return {
          id: d.id,
          provider,
          fileId: String(data.fileId || ''),
          fileName: String(data.fileName || ''),
          webViewLink: String(data.webViewLink || ''),
          exportType: String(data.exportType || ''),
          rowCount: Number(data.rowCount || 0),
          createdAtLabel: createdDate,
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'workspaceExports');
    }
  );
}

export async function saveGameScoreToFirestore(
  uid: string,
  record: Omit<GameScoreRecord, 'id' | 'createdAtLabel'>
): Promise<string> {
  const id = makeSafeId('game');
  const path = `gameScores/${id}`;
  try {
    await setDoc(doc(db, 'gameScores', id), {
      userId: uid,
      score: Math.max(0, Math.min(1000000, Math.round(Number(record.score) || 0))),
      lanterns: Math.max(0, Math.min(10000, Math.round(Number(record.lanterns) || 0))),
      hazardsCalmed: Math.max(0, Math.min(10000, Math.round(Number(record.hazardsCalmed) || 0))),
      milestoneLabel: record.milestoneLabel.trim().slice(0, 80) || 'Night Channel',
      outcome: record.outcome === 'VICTORY' ? 'VICTORY' : 'GAME_OVER',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserGameScores(
  uid: string,
  onData: (records: GameScoreRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'gameScores'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: GameScoreRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        const createdDate =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })
            : 'Just now';
        return {
          id: d.id,
          score: Number(data.score || 0),
          lanterns: Number(data.lanterns || 0),
          hazardsCalmed: Number(data.hazardsCalmed || 0),
          milestoneLabel: String(data.milestoneLabel || 'Night Channel'),
          outcome: data.outcome === 'VICTORY' ? 'VICTORY' : 'GAME_OVER',
          createdAtLabel: createdDate,
        };
      });
      items.sort((a, b) => b.score - a.score);
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'gameScores');
    }
  );
}

