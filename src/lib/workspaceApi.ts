import type { AttendanceEntry } from '../utils/recoveryLogic';
import type { CurfewMusterEntry, ResidentRequestItem, UaScreenEntry } from '../types';

export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
  size?: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: Array<{ sheetId: number; title: string }>;
}

export interface SheetPreviewData {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheetTitle: string;
  range: string;
  rows: string[][];
}

export function buildRosterSheetRows(
  residents: Array<{
    name: string;
    house: string;
    cleanDate: string;
    meetingsWeek: string;
    status: string;
    rulesSigned: boolean;
  }>
): string[][] {
  return [
    ['Resident Name', 'House', 'Clean Date', 'Meetings (Wk)', 'Status', 'Handbook Signed'],
    ...residents.map((r) => [
      r.name,
      r.house,
      r.cleanDate,
      r.meetingsWeek,
      r.status,
      r.rulesSigned ? 'Signed' : 'Pending',
    ]),
  ];
}

export function buildAttendanceSheetRows(logs: AttendanceEntry[]): string[][] {
  return [
    ['Fellowship', 'Meeting Name', 'Address', 'Chair Initials', 'Verified', 'Attended'],
    ...logs.map((entry) => [
      entry.fellowship,
      entry.meetingName,
      entry.address,
      entry.chairInitials || 'Pending',
      entry.verified ? 'Yes' : 'No',
      entry.attendedAt,
    ]),
  ];
}

export function buildCurfewUaSheetRows(
  curfewLogs: CurfewMusterEntry[],
  uaScreens: UaScreenEntry[]
): { curfewRows: string[][]; uaRows: string[][] } {
  const curfewRows: string[][] = [
    ['Resident', 'House', 'Room / Bed', 'Clean Days', 'Check-In Time', 'Method', 'Status', 'Notes'],
    ...curfewLogs.map((c) => [
      c.residentName,
      c.house,
      c.roomBed,
      String(c.cleanDays),
      c.checkInTime,
      c.method,
      c.status,
      c.notes,
    ]),
  ];

  const uaRows: string[][] = [
    ['Resident', 'House', 'Panel', 'Temp (F)', 'Result', 'Staff', 'Logged At', 'Notes'],
    ...uaScreens.map((u) => [
      u.residentName,
      u.house,
      u.panelType,
      String(u.specimenTempF),
      u.result,
      u.staffInitials,
      u.loggedAt,
      u.notes,
    ]),
  ];

  return { curfewRows, uaRows };
}

export function buildCompliancePacketHtml(params: {
  residentName: string;
  house: string;
  rulesSigned: boolean;
  signatureName: string;
  attendanceCount: number;
  curfewLogs: CurfewMusterEntry[];
  uaScreens: UaScreenEntry[];
  requests: ResidentRequestItem[];
}): string {
  const escapeHtml = (input: string) =>
    input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const now = new Date().toLocaleString();
  const curfewHtml = params.curfewLogs
    .map(
      (c) =>
        `<tr><td>${escapeHtml(c.residentName)}</td><td>${escapeHtml(c.house)}</td><td>${escapeHtml(c.checkInTime)}</td><td>${escapeHtml(c.status)}</td></tr>`
    )
    .join('');

  const uaHtml = params.uaScreens
    .map(
      (u) =>
        `<tr><td>${escapeHtml(u.residentName)}</td><td>${escapeHtml(u.panelType)}</td><td>${escapeHtml(String(u.specimenTempF))}F</td><td>${escapeHtml(u.result)}</td></tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Dry Ground Recovery — NARR Compliance &amp; Intake Packet</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; padding: 32px; max-width: 820px; margin: 0 auto; }
    h1 { color: #102e24; margin-bottom: 4px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0 24px; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f1f5f9; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #dcfce7; color: #166534; font-weight: 600; font-size: 12px; }
  </style>
</head>
<body>
  <h1>Dry Ground Recovery — NARR Level 3 Compliance Packet</h1>
  <p class="meta">Generated: ${escapeHtml(now)} &bull; Resident: ${escapeHtml(params.residentName)} &bull; House: ${escapeHtml(params.house)}</p>
  <p><strong>House Rules E-Signature:</strong> <span class="badge">${params.rulesSigned ? `Signed by ${escapeHtml(params.signatureName)}` : 'Pending Signature'}</span></p>
  <p><strong>Verified Meeting Slips This Week:</strong> ${params.attendanceCount} &bull; <strong>Open Requests:</strong> ${params.requests.filter((r) => r.status !== 'resolved').length}</p>
  <h2>Nightly Curfew Muster Ledger</h2>
  <table><thead><tr><th>Resident</th><th>House</th><th>Time</th><th>Status</th></tr></thead><tbody>${curfewHtml}</tbody></table>
  <h2>12-Panel Rapid UA Custody Log</h2>
  <table><thead><tr><th>Resident</th><th>Panel</th><th>Specimen Temp</th><th>Outcome</th></tr></thead><tbody>${uaHtml}</tbody></table>
</body>
</html>`;
}

export function parseSheetPreviewValues(values: unknown): string[][] {
  if (!Array.isArray(values)) return [];
  return values.map((row) =>
    Array.isArray(row) ? row.map((cell) => (cell == null ? '' : String(cell))) : []
  );
}

async function workspaceFetch<T>(url: string, accessToken: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  const response = await fetch(url, { ...init, headers });
  if (response.status === 401) {
    throw new Error('GOOGLE_TOKEN_EXPIRED');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const apiMessage =
      typeof data?.error?.message === 'string'
        ? data.error.message
        : `Google Workspace request failed (${response.status})`;
    throw new Error(apiMessage);
  }
  return data as T;
}

export async function listDriveFiles(
  accessToken: string,
  searchTerm = '',
  onlySpreadsheets = false
): Promise<DriveFileSummary[]> {
  const filters = ['trashed = false'];
  if (onlySpreadsheets) {
    filters.push("mimeType = 'application/vnd.google-apps.spreadsheet'");
  }
  const trimmed = searchTerm.trim().replace(/'/g, "\\'");
  if (trimmed) {
    filters.push(`name contains '${trimmed}'`);
  }
  const params = new URLSearchParams({
    q: filters.join(' and '),
    pageSize: '20',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,webViewLink,size)',
  });

  const data = await workspaceFetch<{ files?: DriveFileSummary[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken
  );
  return data.files ?? [];
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const params = new URLSearchParams({
    fields: 'spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)',
  });
  const data = await workspaceFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { sheetId?: number; title?: string } }>;
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?${params.toString()}`,
    accessToken
  );

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}`,
    sheets: (data.sheets ?? []).map((s, idx) => ({
      sheetId: s.properties?.sheetId ?? idx,
      title: s.properties?.title || `Tab ${idx + 1}`,
    })),
  };
}

export async function readFirstOrSelectedSheet(
  accessToken: string,
  spreadsheetId: string,
  preferredSheetTitle?: string
): Promise<SheetPreviewData> {
  const meta = await getSpreadsheetMetadata(accessToken, spreadsheetId);
  const chosenSheet =
    meta.sheets.find((s) => s.title === preferredSheetTitle) ?? meta.sheets[0];

  if (!chosenSheet) {
    throw new Error('This spreadsheet does not contain any readable tabs.');
  }

  const safeSheetName = `'${chosenSheet.title.replace(/'/g, "''")}'!A1:H25`;
  const data = await workspaceFetch<{ range?: string; values?: unknown }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeSheetName)}`,
    accessToken
  );

  return {
    spreadsheetId: meta.spreadsheetId,
    spreadsheetTitle: meta.title,
    sheetTitle: chosenSheet.title,
    range: data.range || safeSheetName,
    rows: parseSheetPreviewValues(data.values),
  };
}

export async function createDryGroundSpreadsheet(
  accessToken: string,
  title: string,
  tabs: Array<{ title: string; rows: string[][] }>
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; title: string; rowCount: number }> {
  const createResp = await workspaceFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      properties: { title },
      sheets: tabs.map((tab) => ({
        properties: { title: tab.title },
      })),
    }),
  });

  const valueData = tabs.map((tab) => ({
    range: `'${tab.title.replace(/'/g, "''")}'!A1`,
    values: tab.rows,
  }));

  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(createResp.spreadsheetId)}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: valueData,
      }),
    }
  );

  const rowCount = tabs.reduce((sum, tab) => sum + Math.max(0, tab.rows.length - 1), 0);
  return {
    spreadsheetId: createResp.spreadsheetId,
    spreadsheetUrl:
      createResp.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${createResp.spreadsheetId}`,
    title: createResp.properties?.title || title,
    rowCount,
  };
}

export async function appendRowsToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  rows: string[][]
): Promise<{ updatedRows: number; spreadsheetUrl: string }> {
  const safeRange = `'${sheetTitle.replace(/'/g, "''")}'!A1`;
  const resp = await workspaceFetch<{
    updates?: { updatedRows?: number };
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeRange)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: rows }),
    }
  );

  return {
    updatedRows: resp.updates?.updatedRows ?? rows.length,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
  };
}

export async function ensureDryGroundFolder(accessToken: string): Promise<string> {
  const searchParams = new URLSearchParams({
    q: "mimeType = 'application/vnd.google-apps.folder' and name = 'Dry Ground Recovery' and trashed = false",
    fields: 'files(id,name)',
    pageSize: '1',
  });
  const existing = await workspaceFetch<{ files?: Array<{ id: string }> }>(
    `https://www.googleapis.com/drive/v3/files?${searchParams.toString()}`,
    accessToken
  );
  if (existing.files?.[0]?.id) {
    return existing.files[0].id;
  }

  const created = await workspaceFetch<{ id: string }>(
    'https://www.googleapis.com/drive/v3/files?fields=id',
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dry Ground Recovery',
        mimeType: 'application/vnd.google-apps.folder',
      }),
    }
  );
  return created.id;
}

export async function uploadDocumentToDrive(
  accessToken: string,
  fileName: string,
  mimeType: string,
  content: string,
  convertToGoogleDoc = false
): Promise<DriveFileSummary> {
  const folderId = await ensureDryGroundFolder(accessToken);
  const boundary = `dryground_${Date.now()}`;
  const metadata: Record<string, unknown> = {
    name: fileName,
    parents: [folderId],
  };
  if (convertToGoogleDoc) {
    metadata.mimeType = 'application/vnd.google-apps.document';
  }

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    `Content-Type: ${mimeType}; charset=UTF-8`,
    '',
    content,
    `--${boundary}--`,
  ].join('\r\n');

  return workspaceFetch<DriveFileSummary>(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink',
    accessToken,
    {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );
}

export async function trashDriveFile(accessToken: string, fileId: string): Promise<void> {
  await workspaceFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    accessToken,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trashed: true }),
    }
  );
}
