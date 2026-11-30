export interface AttendanceEntry {
  id: string;
  fellowship: string;
  meetingName: string;
  address: string;
  chairInitials: string;
  verified: boolean;
  attendedAt: string;
}

export interface MeetingRecord {
  id: string;
  fellowship: 'AA' | 'NA' | 'CA' | 'Al-Anon';
  name: string;
  status: string;
  distance: string;
  distanceMiles: number;
  time: string;
  format: string;
  address: string;
  lat: number;
  lng: number;
  tags: string[];
  cta: string;
  pinTop: string;
  pinLeft: string;
  sourceUrl: string;
}

export interface ResourceDirectoryEntry {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  website?: string;
  notes?: string;
  lat?: number;
  lng?: number;
}

export function calculateDaysClean(cleanDateIso: string, referenceDate: Date = new Date()): number {
  const parsed = new Date(`${cleanDateIso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return 0;
  const refUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const diffMs = refUtc - parsed.getTime();
  if (diffMs < 0) return 0;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function computeWeeklyMeetingCompliance(
  logs: AttendanceEntry[],
  monthsClean: number
): {
  requiredWeekly: number;
  selfReportedCount: number;
  verifiedCount: number;
  remainingToVerify: number;
  meetsTarget: boolean;
} {
  // Dry Ground Handbook p. 31: 5 meetings weekly under 12 months, 3 meetings weekly after 12 months.
  const requiredWeekly = monthsClean >= 12 ? 3 : 5;
  const selfReportedCount = logs.length;
  const verifiedCount = logs.filter((entry) => entry.verified).length;
  const remainingToVerify = Math.max(0, requiredWeekly - verifiedCount);
  return {
    requiredWeekly,
    selfReportedCount,
    verifiedCount,
    remainingToVerify,
    meetsTarget: verifiedCount >= requiredWeekly,
  };
}

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function filterMeetingsList<T extends Pick<MeetingRecord, 'fellowship' | 'name' | 'address' | 'format' | 'distanceMiles'>>(
  meetings: T[],
  fellowship: string,
  query: string,
  maxMiles: number
): T[] {
  const normalized = query.trim().toLowerCase();
  const isDefaultAddress =
    normalized.includes('creekside dr') || normalized === '37211' || normalized === 'nashville';

  return meetings.filter((m) => {
    const matchesFellowship = fellowship === 'All' || m.fellowship === fellowship;
    const matchesRadius = m.distanceMiles <= maxMiles;
    const matchesText =
      !normalized ||
      isDefaultAddress ||
      m.name.toLowerCase().includes(normalized) ||
      m.address.toLowerCase().includes(normalized) ||
      m.format.toLowerCase().includes(normalized) ||
      m.fellowship.toLowerCase().includes(normalized);
    return matchesFellowship && matchesRadius && matchesText;
  });
}

export function filterNashvilleResources<T extends ResourceDirectoryEntry>(
  items: T[],
  category: string,
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      (item.notes?.toLowerCase().includes(q) ?? false);
    return matchesCategory && matchesQuery;
  });
}
