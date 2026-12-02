import type { ParsedFormResponse } from '../lib/workspaceSuiteApi';
import type {
  ManagedResidentRecord,
  PaymentTransaction,
  ScreenId,
  UserRole,
} from '../types';

export interface NavSection {
  id: string;
  label: string;
  defaultOpen: boolean;
  items: Array<{
    screen: ScreenId;
    label: string;
    badge?: 'unread' | 'intake' | 'overdue';
  }>;
}

export function getNavigationForRole(role: UserRole): NavSection[] {
  if (role === 'resident') {
    return [
      {
        id: 'recovery',
        label: 'My Recovery',
        defaultOpen: true,
        items: [
          { screen: 'resident-home', label: 'Home Dashboard' },
          { screen: 'daily-checkin', label: 'Daily Check-In & Journal' },
          { screen: 'goals-habits', label: 'Goals & Daily Habits' },
          { screen: 'ai-coach', label: 'AI Coach & Live Voice' },
          { screen: 'steadfast-game', label: 'Steadfast Harbor Focus' },
        ],
      },
      {
        id: 'house',
        label: 'My House & Rent',
        defaultOpen: true,
        items: [
          { screen: 'reports-finance', label: 'My Rent & Venmo' },
          { screen: 'community-chores', label: 'House Chores' },
          { screen: 'intake-rules', label: 'Intake & House Rules', badge: 'intake' },
          { screen: 'requests-feedback', label: 'Passes & Requests' },
          { screen: 'notifications', label: 'Notifications', badge: 'unread' },
        ],
      },
      {
        id: 'community',
        label: 'Meetings & Fellowship',
        defaultOpen: false,
        items: [
          { screen: 'calendar-view', label: 'House Calendar' },
          { screen: 'meetings-finder', label: 'Meetings & NA/AA Map' },
          { screen: 'messaging', label: 'Messages & Rides' },
          { screen: 'sponsors-directory', label: 'Sponsors & Mentors' },
          { screen: 'media-library', label: 'Recovery Audio' },
          { screen: 'resources-guide', label: 'Nashville How-To Guide' },
          { screen: 'life-goals', label: 'Life Goals' },
        ],
      },
    ];
  }

  if (role === 'house_manager') {
    return [
      {
        id: 'ops',
        label: 'House Operations',
        defaultOpen: true,
        items: [
          { screen: 'admin-dashboard', label: 'House Overview' },
          { screen: 'curfew-ua-ops', label: 'Curfew & 12-Panel UA' },
          { screen: 'reports-finance', label: 'Rent, Venmo & Reports', badge: 'overdue' },
          { screen: 'community-chores', label: 'House Chore Rosters' },
          { screen: 'requests-feedback', label: 'Passes & Grievances' },
        ],
      },
      {
        id: 'sync',
        label: 'Schedule & Workspace',
        defaultOpen: true,
        items: [
          { screen: 'calendar-view', label: 'House Calendar' },
          { screen: 'workspace-sync', label: 'Google Workspace Suite' },
          { screen: 'messaging', label: 'Housemate Chat & Rides' },
          { screen: 'meetings-finder', label: 'Nashville NA/AA Map' },
          { screen: 'notifications', label: 'Staff Alerts', badge: 'unread' },
        ],
      },
    ];
  }

  // Administrator
  return [
    {
      id: 'exec',
      label: 'Executive & Finance',
      defaultOpen: true,
      items: [
        { screen: 'admin-dashboard', label: 'Executive Dashboard' },
        { screen: 'reports-finance', label: 'Financials, Venmo & Reports', badge: 'overdue' },
        { screen: 'workspace-sync', label: 'Forms Intake & Workspace' },
      ],
    },
    {
      id: 'house-ops',
      label: 'All-House Operations',
      defaultOpen: true,
      items: [
        { screen: 'curfew-ua-ops', label: 'Curfew & UA Compliance' },
        { screen: 'calendar-view', label: 'All-House Calendar' },
        { screen: 'requests-feedback', label: 'Grievances & Passes' },
        { screen: 'notifications', label: 'Executive Alerts', badge: 'unread' },
      ],
    },
  ];
}

export function getDefaultScreenForRole(role: UserRole): ScreenId {
  if (role === 'resident') return 'resident-home';
  return 'admin-dashboard';
}

export function detectHouseFromIntakeAnswer(
  rawValue: string
): 'Creekside' | 'Whitaker' | 'Benzing' {
  const lower = rawValue.toLowerCase();
  if (lower.includes('whitaker')) return 'Whitaker';
  if (lower.includes('benzing')) return 'Benzing';
  return 'Creekside';
}

export function makeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'D.G.';
  if (parts.length === 1) return `${parts[0][0].toUpperCase()}.`;
  return `${parts[0][0].toUpperCase()}.${parts[parts.length - 1][0].toUpperCase()}.`;
}

export function mapGoogleFormResponseToResident(
  response: ParsedFormResponse
): {
  resident: ManagedResidentRecord;
  initialInvoice: PaymentTransaction;
} {
  const findAnswer = (patterns: RegExp[]): string => {
    for (const a of response.answers) {
      const label = a.question || a.questionId || '';
      if (patterns.some((p) => p.test(label))) {
        return a.value.trim();
      }
    }
    return '';
  };

  const name =
    findAnswer([/legal name/i, /full name/i, /applicant/i]) ||
    response.answers[0]?.value?.trim() ||
    'New Applicant';

  const houseRaw = findAnswer([/house/i, /location/i]) || response.answers[1]?.value || 'Creekside';
  const house = detectHouseFromIntakeAnswer(houseRaw);

  const sobrietyRaw =
    findAnswer([/clean/i, /sobriety/i, /fellowship/i]) || response.answers[2]?.value || '';
  const fellowshipMatch = sobrietyRaw.match(/\b(NA|AA|CA|SMART)\b/i);
  const fellowship = (fellowshipMatch ? fellowshipMatch[1].toUpperCase() : 'NA') as
    | 'NA'
    | 'AA'
    | 'CA'
    | 'SMART';
  const dateMatch = sobrietyRaw.match(/\d{4}-\d{2}-\d{2}/);
  const cleanDate = dateMatch ? dateMatch[0] : new Date().toISOString().slice(0, 10);

  const emergencyContact =
    findAnswer([/emergency/i, /contact/i]) || response.answers[3]?.value || 'Pending verification';
  const employmentNotes =
    findAnswer([/employment/i, /re-entry/i, /transport/i]) ||
    response.answers[4]?.value ||
    'Needs Nashville job & WeGo pass setup';
  const rulesAck = findAnswer([/rules/i, /agreement/i, /curfew/i]) || response.answers[5]?.value || '';
  const rulesSigned = /agree|yes|signed|accept/i.test(rulesAck);

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 20);

  const residentId = `gform-${response.responseId}`;
  const submittedDate = response.submittedAt
    ? response.submittedAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const resident: ManagedResidentRecord = {
    id: residentId,
    formResponseId: response.responseId,
    initials: makeInitials(name),
    name,
    email: response.respondentEmail || `${slug || 'resident'}@dryground.org`,
    phone: '(615) 555-0148',
    venmoHandle: `@${slug || 'resident'}-nash`,
    house,
    bedNumber: house === 'Creekside' ? 'Rm 3B' : house === 'Whitaker' ? 'Rm 2A' : 'Rm 1C',
    cleanDate,
    fellowship,
    emergencyContact,
    employmentNotes,
    rulesSigned,
    status: rulesSigned ? 'Active' : 'Intake',
    meetingsThisWeek: 0,
    meetingsRequired: 5,
    weeklyRate: 175,
    balanceDue: 350, // $175 move-in fee + $175 Week 1 rent
    lastPaymentDate: 'Pending move-in',
    lastPaymentMethod: 'Venmo',
    source: 'google_forms',
    intakeSubmittedAt: submittedDate,
  };

  const initialInvoice: PaymentTransaction = {
    id: `tx-intake-${response.responseId}`,
    residentId,
    residentName: name,
    house,
    amount: 350,
    method: 'Venmo',
    referenceCode: `INTAKE-${response.responseId.slice(-5).toUpperCase()}`,
    status: 'pending',
    periodLabel: 'Move-In Fee + Week 1 Bed Rent',
    recordedAt: submittedDate,
    receiptSentVia: [],
  };

  return { resident, initialInvoice };
}

export function buildVenmoPaymentUrl(params: {
  handle: string;
  txn: 'pay' | 'charge';
  amount: number;
  note: string;
}): string {
  const cleanHandle = params.handle.replace(/^@+/, '').replace(/[^a-zA-Z0-9_-]/g, '') || 'DryGroundRecovery';
  const safeAmount = Math.max(1, Number(params.amount) || 0).toFixed(2);
  const encodedNote = encodeURIComponent(params.note.trim().slice(0, 140));
  return `https://venmo.com/${cleanHandle}?txn=${params.txn}&amount=${safeAmount}&note=${encodedNote}`;
}

export function buildSmsPaymentUri(phone: string, message: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `sms:${digits}?body=${encodeURIComponent(message)}`;
}

export function buildPaymentNotificationCopy(params: {
  type: 'receipt' | 'reminder';
  residentName: string;
  house: string;
  amount: number;
  periodLabel: string;
  referenceCode?: string;
  venmoHandle?: string;
}): { subject: string; smsBody: string; emailBody: string; pushTitle: string } {
  const formattedAmt = `$${params.amount.toFixed(2)}`;
  if (params.type === 'receipt') {
    const refPart = params.referenceCode ? ` (Ref: ${params.referenceCode})` : '';
    return {
      pushTitle: `Payment Receipt Confirmed — ${formattedAmt}`,
      subject: `Dry Ground Recovery — Payment Receipt (${formattedAmt})`,
      smsBody: `Dry Ground Recovery (${params.house}): We received your ${formattedAmt} payment for ${params.periodLabel}${refPart}. Thank you for staying current!`,
      emailBody: [
        `Hi ${params.residentName},`,
        '',
        `This confirms receipt of your ${formattedAmt} housing payment for ${params.periodLabel} at ${params.house} House${refPart}.`,
        '',
        'Your current balance has been updated in the Dry Ground Resident Portal.',
        '',
        '— Dry Ground Recovery Housing (Nashville, TN)',
      ].join('\n'),
    };
  }

  return {
    pushTitle: `Rent Balance Reminder — ${formattedAmt} Due`,
    subject: `Dry Ground Recovery — Housing Balance Reminder (${formattedAmt})`,
    smsBody: `Dry Ground Recovery (${params.house}): Friendly reminder that ${formattedAmt} is due for ${params.periodLabel}. You can pay via Venmo @DryGroundRecovery or message your house manager if you need a payment plan.`,
    emailBody: [
      `Hi ${params.residentName},`,
      '',
      `This is a friendly reminder from Dry Ground Recovery (${params.house} House) that ${formattedAmt} is currently outstanding for ${params.periodLabel}.`,
      '',
      'To pay via Venmo: send to @DryGroundRecovery and include your name & house in the note.',
      'If you need to arrange a payday payment plan, please message your House Manager today.',
      '',
      '— Dry Ground Recovery Housing (Nashville, TN)',
    ].join('\n'),
  };
}

export interface HouseBreakdown {
  house: 'Creekside' | 'Whitaker' | 'Benzing';
  capacity: number;
  occupied: number;
  collected: number;
  outstanding: number;
  pendingIntakes: number;
  compliantResidents: number;
}

export interface FinancialReportSummary {
  totalCollected: number;
  totalOutstanding: number;
  collectionRatePct: number;
  totalResidents: number;
  totalCapacity: number;
  occupancyPct: number;
  pendingIntakes: number;
  overdueCount: number;
  googleFormsCount: number;
  byHouse: HouseBreakdown[];
}

const HOUSE_CAPACITIES: Record<'Creekside' | 'Whitaker' | 'Benzing', number> = {
  Creekside: 8,
  Whitaker: 6,
  Benzing: 6,
};

export function computeFinancialReportSummary(
  residents: ManagedResidentRecord[],
  transactions: PaymentTransaction[]
): FinancialReportSummary {
  const totalCollected = transactions
    .filter((t) => t.status === 'paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalOutstanding = residents.reduce((sum, r) => sum + Math.max(0, r.balanceDue), 0);
  const gross = totalCollected + totalOutstanding;
  const collectionRatePct = gross > 0 ? Math.round((totalCollected / gross) * 100) : 100;

  const totalCapacity =
    HOUSE_CAPACITIES.Creekside + HOUSE_CAPACITIES.Whitaker + HOUSE_CAPACITIES.Benzing;
  const activeOrIntake = residents.filter((r) => r.status !== 'Alumni');
  const occupancyPct = Math.min(100, Math.round((activeOrIntake.length / totalCapacity) * 100));

  const houses: Array<'Creekside' | 'Whitaker' | 'Benzing'> = [
    'Creekside',
    'Whitaker',
    'Benzing',
  ];

  const byHouse: HouseBreakdown[] = houses.map((house) => {
    const houseRes = activeOrIntake.filter((r) => r.house === house);
    const housePaid = transactions
      .filter((t) => t.house === house && t.status === 'paid')
      .reduce((sum, t) => sum + t.amount, 0);
    const houseDue = houseRes.reduce((sum, r) => sum + Math.max(0, r.balanceDue), 0);
    const pendingIntakes = houseRes.filter((r) => !r.rulesSigned || r.status === 'Intake').length;
    const compliantResidents = houseRes.filter(
      (r) => r.rulesSigned && r.meetingsThisWeek >= r.meetingsRequired
    ).length;

    return {
      house,
      capacity: HOUSE_CAPACITIES[house],
      occupied: houseRes.length,
      collected: housePaid,
      outstanding: houseDue,
      pendingIntakes,
      compliantResidents,
    };
  });

  return {
    totalCollected,
    totalOutstanding,
    collectionRatePct,
    totalResidents: activeOrIntake.length,
    totalCapacity,
    occupancyPct,
    pendingIntakes: activeOrIntake.filter((r) => !r.rulesSigned || r.status === 'Intake').length,
    overdueCount: activeOrIntake.filter((r) => r.balanceDue > 0).length,
    googleFormsCount: residents.filter((r) => r.source === 'google_forms').length,
    byHouse,
  };
}

export function buildFinancialCsv(
  residents: ManagedResidentRecord[],
  transactions: PaymentTransaction[]
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    [
      'Resident',
      'House',
      'Status',
      'Intake Source',
      'Rules Signed',
      'Weekly Meetings',
      'Venmo Handle',
      'Weekly Rate',
      'Balance Due',
      'Last Payment',
    ]
      .map(esc)
      .join(','),
    ...residents.map((r) =>
      [
        r.name,
        r.house,
        r.status,
        r.source === 'google_forms' ? 'Google Forms' : 'In-App',
        r.rulesSigned ? 'Signed' : 'Pending',
        `${r.meetingsThisWeek}/${r.meetingsRequired}`,
        r.venmoHandle,
        `$${r.weeklyRate}`,
        `$${r.balanceDue}`,
        r.lastPaymentDate,
      ]
        .map(esc)
        .join(',')
    ),
    '',
    ['Transaction ID', 'Date', 'Resident', 'House', 'Method', 'Period', 'Status', 'Amount']
      .map(esc)
      .join(','),
    ...transactions.map((t) =>
      [
        t.referenceCode,
        t.recordedAt,
        t.residentName,
        t.house,
        t.method,
        t.periodLabel,
        t.status,
        `$${t.amount}`,
      ]
        .map(esc)
        .join(',')
    ),
  ];
  return lines.join('\n');
}
