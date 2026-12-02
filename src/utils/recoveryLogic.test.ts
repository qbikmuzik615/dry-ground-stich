import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDaysClean,
  computeWeeklyMeetingCompliance,
  filterMeetingsList,
  filterNashvilleResources,
  isSafeExternalUrl,
} from './recoveryLogic';
import {
  buildAttendanceSheetRows,
  buildCompliancePacketHtml,
  buildCurfewUaSheetRows,
  buildRosterSheetRows,
  parseSheetPreviewValues,
} from '../lib/workspaceApi';

test('calculateDaysClean computes accurate UTC day count and handles future/invalid dates', () => {
  const ref = new Date('2026-11-29T12:00:00Z');
  assert.equal(calculateDaysClean('2026-10-18', ref), 42);
  assert.equal(calculateDaysClean('2026-12-05', ref), 0);
  assert.equal(calculateDaysClean('not-a-date', ref), 0);
});

test('computeWeeklyMeetingCompliance enforces handbook 5/week (<12mo) and 3/week (12+mo) and separates verified vs self-reported', () => {
  const logs = [
    { id: '1', fellowship: 'NA', meetingName: 'Recovery Together', address: 'Nashville', chairInitials: 'M.T.', verified: true, attendedAt: '2026-11-28' },
    { id: '2', fellowship: 'AA', meetingName: 'Last Stop Club', address: 'Nashville', chairInitials: 'J.D.', verified: true, attendedAt: '2026-11-27' },
    { id: '3', fellowship: 'NA', meetingName: 'New Freedom NA', address: 'Nashville', chairInitials: 'R.C.', verified: false, attendedAt: '2026-11-26' },
  ];

  const earlyRecovery = computeWeeklyMeetingCompliance(logs, 2);
  assert.equal(earlyRecovery.requiredWeekly, 5);
  assert.equal(earlyRecovery.selfReportedCount, 3);
  assert.equal(earlyRecovery.verifiedCount, 2);
  assert.equal(earlyRecovery.remainingToVerify, 3);
  assert.equal(earlyRecovery.meetsTarget, false);

  const seniorRecovery = computeWeeklyMeetingCompliance(
    [...logs, { ...logs[2], id: '4', verified: true }],
    14
  );
  assert.equal(seniorRecovery.requiredWeekly, 3);
  assert.equal(seniorRecovery.verifiedCount, 3);
  assert.equal(seniorRecovery.meetsTarget, true);
});

test('isSafeExternalUrl allows only http/https and rejects javascript/data schemes', () => {
  assert.equal(isSafeExternalUrl('https://nanashville.org/meetings/'), true);
  assert.equal(isSafeExternalUrl('http://aanashville.org'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl('not a url'), false);
});

test('filterMeetingsList filters by fellowship, radius, and keyword', () => {
  const sample = [
    { fellowship: 'NA' as const, name: 'NA - Recovery Together', address: '890 Thompson Ln', format: 'Basic Text', distanceMiles: 3.1 },
    { fellowship: 'AA' as const, name: 'Last Stop Club', address: '2122 Utopia Ave', format: 'Big Book', distanceMiles: 2.2 },
    { fellowship: 'CA' as const, name: 'CA - Freedom Group', address: 'Antioch', format: 'Open', distanceMiles: 8.5 },
  ];
  assert.equal(filterMeetingsList(sample, 'NA', '', 5).length, 1);
  assert.equal(filterMeetingsList(sample, 'All', 'Creekside Dr, Nashville', 5).length, 2);
  assert.equal(filterMeetingsList(sample, 'All', 'Utopia', 10).length, 1);
});

test('filterNashvilleResources filters by category and keyword', () => {
  const resources = [
    { id: '1', name: 'The Branch of Nashville', category: 'Food Pantries', address: '41 Tusculm Rd', phone: '615-555-0100' },
    { id: '2', name: 'Staff Zone', category: 'Employment', address: '271 Hermitage Ave', phone: '615-242-9663' },
  ];
  assert.equal(filterNashvilleResources(resources, 'Food Pantries', '').length, 1);
  assert.equal(filterNashvilleResources(resources, 'All', 'Hermitage').length, 1);
});

test('Workspace Sheets row builders format structured headers and rows accurately', () => {
  const roster = buildRosterSheetRows([
    { name: 'Jordan Davis', house: 'Creekside', cleanDate: 'Apr 2, 2025', meetingsWeek: '4 / 5', status: 'Active', rulesSigned: true },
  ]);
  assert.equal(roster.length, 2);
  assert.equal(roster[0][0], 'Resident Name');
  assert.equal(roster[1][5], 'Signed');

  const att = buildAttendanceSheetRows([
    { id: '1', fellowship: 'NA', meetingName: 'Recovery Together', address: '890 Thompson Ln', chairInitials: 'M.T.', verified: true, attendedAt: 'Mon 7:30 PM' },
  ]);
  assert.equal(att.length, 2);
  assert.equal(att[1][4], 'Yes');

  const { curfewRows, uaRows } = buildCurfewUaSheetRows(
    [
      {
        id: 'c1',
        residentName: 'D. Vance',
        initials: 'DV',
        house: 'Creekside',
        roomBed: 'Room 201',
        cleanDays: 89,
        checkInTime: '22:15',
        method: 'Geo-Fence ETA Ping',
        status: 'excused_pass',
        notes: 'Overtime',
      },
    ],
    [
      {
        id: 'u1',
        residentName: 'Jordan Davis',
        initials: 'JD',
        house: 'Creekside',
        panelType: '12-Panel + FEN + EtG',
        specimenTempF: 97.6,
        result: 'cleared_negative',
        staffInitials: 'MT',
        loggedAt: '8:15 PM',
        notes: 'Cleared',
      },
    ]
  );
  assert.equal(curfewRows.length, 2);
  assert.equal(uaRows.length, 2);
  assert.equal(uaRows[1][3], '97.6');
});

test('buildCompliancePacketHtml safely escapes HTML special characters and parseSheetPreviewValues normalizes rows', () => {
  const html = buildCompliancePacketHtml({
    residentName: 'Jordan <script>alert(1)</script>',
    house: 'Creekside',
    rulesSigned: true,
    signatureName: 'Jordan & Co',
    attendanceCount: 4,
    curfewLogs: [],
    uaScreens: [],
    requests: [],
  });
  assert.equal(html.includes('<script>alert(1)</script>'), false);
  assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
  assert.equal(html.includes('Jordan &amp; Co'), true);

  assert.deepEqual(parseSheetPreviewValues([['Name', 42, null]]), [['Name', '42', '']]);
  assert.deepEqual(parseSheetPreviewValues(null), []);
});

