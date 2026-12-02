import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildFinancialCsv,
  buildPaymentNotificationCopy,
  buildSmsPaymentUri,
  buildVenmoPaymentUrl,
  computeFinancialReportSummary,
  getNavigationForRole,
  mapGoogleFormResponseToResident,
} from './operationsLogic';

test('getNavigationForRole strictly isolates Resident vs House Manager vs Admin menus', () => {
  const residentScreens = getNavigationForRole('resident').flatMap((s) =>
    s.items.map((i) => i.screen)
  );
  const managerScreens = getNavigationForRole('house_manager').flatMap((s) =>
    s.items.map((i) => i.screen)
  );
  const adminScreens = getNavigationForRole('admin').flatMap((s) =>
    s.items.map((i) => i.screen)
  );

  assert.equal(residentScreens.includes('admin-dashboard'), false);
  assert.equal(residentScreens.includes('curfew-ua-ops'), false);
  assert.equal(residentScreens.includes('workspace-sync'), false);
  assert.equal(residentScreens.includes('resident-home'), true);

  assert.equal(managerScreens.includes('admin-dashboard'), true);
  assert.equal(managerScreens.includes('curfew-ua-ops'), true);
  assert.equal(managerScreens.includes('daily-checkin'), false);

  assert.equal(adminScreens.includes('reports-finance'), true);
  assert.equal(adminScreens.includes('workspace-sync'), true);
  assert.equal(adminScreens.includes('daily-checkin'), false);
});

test('mapGoogleFormResponseToResident turns raw Google Form submission into live Resident + Billing Invoice', () => {
  const mapped = mapGoogleFormResponseToResident({
    responseId: 'resp-9012',
    submittedAt: '2026-12-01T14:20:00Z',
    respondentEmail: 'caleb.brooks@gmail.com',
    answers: [
      { questionId: 'q1', question: 'Applicant Full Legal Name', value: 'Caleb Brooks' },
      { questionId: 'q2', question: 'Preferred Dry Ground Nashville House', value: 'Whitaker House (5169 Whitaker Dr)' },
      { questionId: 'q3', question: 'Sobriety / Clean Date & Primary Fellowship', value: '2026-10-05 — NA' },
      { questionId: 'q4', question: 'Emergency Contact (Name, Relationship & Phone)', value: 'Sarah Brooks (Sister) 615-555-8821' },
      { questionId: 'q5', question: 'Employment, Re-Entry & Transportation Needs', value: 'Needs WeGo bus pass and warehouse job lead' },
      { questionId: 'q6', question: 'Dry Ground House Rules Acknowledgement', value: 'Yes — I agree to house rules' },
    ],
  });

  assert.equal(mapped.resident.name, 'Caleb Brooks');
  assert.equal(mapped.resident.house, 'Whitaker');
  assert.equal(mapped.resident.fellowship, 'NA');
  assert.equal(mapped.resident.cleanDate, '2026-10-05');
  assert.equal(mapped.resident.rulesSigned, true);
  assert.equal(mapped.resident.source, 'google_forms');
  assert.equal(mapped.resident.balanceDue, 350);
  assert.equal(mapped.initialInvoice.amount, 350);
  assert.equal(mapped.initialInvoice.house, 'Whitaker');
});

test('buildVenmoPaymentUrl and buildSmsPaymentUri produce clean, safe deep-links', () => {
  const url = buildVenmoPaymentUrl({
    handle: '@DryGroundRecovery',
    txn: 'pay',
    amount: 175,
    note: 'Week 49 Rent — Jordan Davis (Creekside)',
  });
  assert.ok(url.startsWith('https://venmo.com/DryGroundRecovery?txn=pay&amount=175.00&note='));

  const sms = buildSmsPaymentUri('(615) 555-0192', 'Receipt confirmed for $175.00');
  assert.ok(sms.startsWith('sms:6155550192?body='));
});

test('computeFinancialReportSummary & buildPaymentNotificationCopy calculate accurate rollups', () => {
  const { resident, initialInvoice } = mapGoogleFormResponseToResident({
    responseId: 'resp-1',
    submittedAt: '2026-12-01T10:00:00Z',
    respondentEmail: 'marcus.hill@example.com',
    answers: [
      { questionId: 'q1', question: 'Applicant Full Legal Name', value: 'Marcus Hill' },
      { questionId: 'q2', question: 'Preferred House', value: 'Creekside' },
    ],
  });
  const paidTx = { ...initialInvoice, id: 'tx-paid', status: 'paid' as const, amount: 175 };
  const summary = computeFinancialReportSummary([resident], [paidTx]);

  assert.equal(summary.totalCollected, 175);
  assert.equal(summary.totalOutstanding, 350);
  assert.equal(summary.collectionRatePct, 33);
  assert.equal(summary.googleFormsCount, 1);
  assert.equal(summary.byHouse.length, 3);

  const receipt = buildPaymentNotificationCopy({
    type: 'receipt',
    residentName: 'Marcus Hill',
    house: 'Creekside',
    amount: 175,
    periodLabel: 'Week 49 Rent',
    referenceCode: 'VEN-8821',
  });
  assert.ok(receipt.smsBody.includes('$175.00'));
  assert.ok(receipt.smsBody.includes('VEN-8821'));

  const csv = buildFinancialCsv([resident], [paidTx]);
  assert.ok(csv.includes('"Marcus Hill"'));
  assert.ok(csv.includes('"Google Forms"'));
});
