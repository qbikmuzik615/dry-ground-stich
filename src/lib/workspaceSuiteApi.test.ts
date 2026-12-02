import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarEventBody,
  buildDocsInsertTextBatch,
  buildIntakeFormBatchUpdate,
  buildMeetingMinutesPlainText,
  buildRawMimeEmail,
  buildResumePlainText,
  extractActionItemsFromMinutes,
  parseGoogleFormResponses,
  sanitizeHeaderValue,
} from './workspaceSuiteApi';

function decodeBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
}

test('sanitizeHeaderValue strips CR and LF to prevent header injection', () => {
  assert.equal(sanitizeHeaderValue('hr@company.com\r\nBcc: evil@test.com'), 'hr@company.com Bcc: evil@test.com');
});

test('buildRawMimeEmail builds valid RFC 2822 base64url payload', () => {
  const raw = buildRawMimeEmail({
    to: 'hiring@nashville-logistics.org',
    cc: 'marcus@drygroundrecovery.org',
    subject: 'Re-Entry Logistics Application — Jordan Davis',
    body: 'Hello team,\n\nPlease see my attached resume Doc link.',
  });
  assert.ok(!raw.includes('+'));
  assert.ok(!raw.includes('/'));
  assert.ok(!raw.endsWith('='));

  const decoded = decodeBase64Url(raw);
  assert.match(decoded, /^To: hiring@nashville-logistics\.org\r\n/);
  assert.match(decoded, /Cc: marcus@drygroundrecovery\.org\r\n/);
  assert.match(decoded, /Subject: Re-Entry Logistics Application/);
  assert.match(decoded, /Content-Type: text\/plain; charset="UTF-8"\r\n\r\nHello team,/);
});

test('buildCalendarEventBody attaches Google Meet conferenceData when requested', () => {
  const payload = buildCalendarEventBody({
    summary: 'Weekly Creekside House Business Meeting',
    description: 'Review meeting slips, chores, and passes.',
    location: '3913 Creekside Dr, Nashville, TN 37211',
    startIso: '2026-12-06T19:00:00-06:00',
    endIso: '2026-12-06T20:00:00-06:00',
    attendeeEmails: ['marcus@drygroundrecovery.org', 'invalid-email'],
    includeGoogleMeet: true,
    requestId: 'req-fixed-1',
  });

  assert.equal(payload.summary, 'Weekly Creekside House Business Meeting');
  assert.deepEqual(payload.attendees, [{ email: 'marcus@drygroundrecovery.org' }]);
  assert.deepEqual(payload.conferenceData, {
    createRequest: {
      requestId: 'req-fixed-1',
      conferenceSolutionKey: { type: 'hangoutsMeet' },
    },
  });
});

test('buildResumePlainText & buildDocsInsertTextBatch format resident resume cleanly', () => {
  const text = buildResumePlainText({
    residentName: 'Jordan Davis',
    phone: '(615) 555-0192',
    email: 'jordan@example.com',
    houseName: 'Creekside House',
    targetRole: 'Warehouse & Forklift Operator',
    summary: 'Dependable team member with OSHA-10 and strong punctuality.',
    skills: ['OSHA-10 Certified', 'Inventory RF Scanners', '  '],
    experience: 'Nashville Fulfillment Center — Material Handler (2023–2025)',
    referencesNote: 'House Manager Marcus Thorne — (615) 707-3969',
  });

  assert.match(text, /JORDAN DAVIS/);
  assert.match(text, /TARGET ROLE: Warehouse & Forklift Operator/);
  assert.match(text, /• OSHA-10 Certified/);
  assert.ok(!text.includes('•   '));

  const batch = buildDocsInsertTextBatch(text);
  assert.equal(batch.requests.length, 1);
  assert.equal(batch.requests[0].insertText.location.index, 1);
});

test('buildIntakeFormBatchUpdate defines description plus 6 Dry Ground intake questions', () => {
  const batch = buildIntakeFormBatchUpdate();
  assert.equal(batch.requests.length, 7);
  assert.ok('updateFormInfo' in batch.requests[0]);
  assert.ok('createItem' in batch.requests[1]);
  assert.ok('createItem' in batch.requests[6]);
});

test('parseGoogleFormResponses extracts applicant answers safely', () => {
  const parsed = parseGoogleFormResponses({
    responses: [
      {
        responseId: 'r-101',
        lastSubmittedTime: '2026-11-30T14:00:00Z',
        respondentEmail: 'applicant@example.com',
        answers: {
          q1: { questionId: 'q1', textAnswers: { answers: [{ value: 'Caleb Brooks' }] } },
          q2: {
            questionId: 'q2',
            textAnswers: { answers: [{ value: 'Creekside House (3913 Creekside Dr)' }] },
          },
        },
      },
    ],
  });

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].respondentEmail, 'applicant@example.com');
  assert.equal(parsed[0].answers[0].value, 'Caleb Brooks');
  assert.equal(parsed[0].answers[1].value, 'Creekside House (3913 Creekside Dr)');
});

test('extractActionItemsFromMinutes extracts unique bulleted action items', () => {
  const minutes = buildMeetingMinutesPlainText({
    title: 'Creekside Sunday Business Meeting',
    house: 'Creekside',
    dateLabel: 'Nov 30, 2026',
    attendees: 'Marcus D., Jordan D., Ben R.',
    meetLink: 'https://meet.google.com/abc-defg-hij',
    aiSummary: [
      'Key Decisions:',
      '- Order kitchen dish soap and trash bags by Tuesday',
      '1. Coordinate carpool van for Thursday NA meeting at 7 PM',
      '* Order kitchen dish soap and trash bags by Tuesday',
      '- Verify 5 signed meeting slips before Sunday 6 PM',
    ].join('\n'),
    rawTranscript: 'Marcus: Let us make sure everyone has rides to Thursday NA.',
  });

  assert.match(minutes, /https:\/\/meet\.google\.com\/abc-defg-hij/);
  const items = extractActionItemsFromMinutes(minutes);
  assert.equal(items.length, 3);
  assert.equal(items[0], 'Order kitchen dish soap and trash bags by Tuesday');
  assert.equal(items[1], 'Coordinate carpool van for Thursday NA meeting at 7 PM');
  assert.equal(items[2], 'Verify 5 signed meeting slips before Sunday 6 PM');
});
