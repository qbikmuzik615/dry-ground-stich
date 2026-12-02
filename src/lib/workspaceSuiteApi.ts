/**
 * Dry Ground Recovery — Google Workspace Suite Client API
 * Pure payload builders + typed client-side REST callers for:
 *   - Google Tasks (tasks.googleapis.com)
 *   - Google Calendar (www.googleapis.com/calendar/v3)
 *   - Google Meet (meet.googleapis.com/v2)
 *   - Google Chat (chat.googleapis.com/v1)
 *   - Google Forms (forms.googleapis.com/v1)
 *   - Google Docs (docs.googleapis.com/v1)
 *   - Gmail (gmail.googleapis.com/gmail/v1)
 *   - Google Contacts / People API (people.googleapis.com/v1)
 *
 * All tokens stay strictly in memory (never stored in localStorage/sessionStorage).
 * All mutating calls MUST be triggered only after explicit user confirmation via WorkspaceConfirmModal.
 */

export const CHAT_CONSOLE_CONFIG_URL =
  'https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=gen-lang-client-0907753928';

// ---------------------------------------------------------------------------
// Shared Fetch Helper
// ---------------------------------------------------------------------------

async function workspaceJsonFetch<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  if (res.status === 401) {
    throw new Error('GOOGLE_TOKEN_EXPIRED');
  }

  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    let parsedMessage = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: { message?: string } };
      if (parsed?.error?.message) parsedMessage = parsed.error.message;
    } catch {
      // keep raw text
    }
    throw new Error(parsedMessage || `Google Workspace request failed (${res.status})`);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Pure, Unit-Testable Helpers & Payload Builders
// ---------------------------------------------------------------------------

export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function buildRawMimeEmail(params: {
  to: string;
  subject: string;
  body: string;
  cc?: string;
}): string {
  const to = sanitizeHeaderValue(params.to);
  const subject = sanitizeHeaderValue(params.subject);
  const cc = params.cc ? sanitizeHeaderValue(params.cc) : '';
  const headers = [
    `To: ${to}`,
    ...(cc ? [`Cc: ${cc}`] : []),
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    params.body.trim(),
  ];
  return encodeBase64Url(headers.join('\r\n'));
}

export interface CalendarEventInput {
  summary: string;
  description: string;
  location: string;
  startIso: string;
  endIso: string;
  attendeeEmails?: string[];
  includeGoogleMeet?: boolean;
  requestId?: string;
}

export function buildCalendarEventBody(input: CalendarEventInput): Record<string, unknown> {
  const attendees = (input.attendeeEmails ?? [])
    .map((e) => e.trim())
    .filter((e) => e.includes('@'))
    .map((email) => ({ email }));

  const body: Record<string, unknown> = {
    summary: input.summary.trim(),
    description: input.description.trim(),
    location: input.location.trim(),
    start: { dateTime: input.startIso, timeZone: 'America/Chicago' },
    end: { dateTime: input.endIso, timeZone: 'America/Chicago' },
  };

  if (attendees.length > 0) {
    body.attendees = attendees;
  }

  if (input.includeGoogleMeet) {
    body.conferenceData = {
      createRequest: {
        requestId: input.requestId || `dryground-${Date.now()}`,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    };
  }

  return body;
}

export interface ResumeDocInput {
  residentName: string;
  phone: string;
  email: string;
  houseName: string;
  targetRole: string;
  summary: string;
  skills: string[];
  experience: string;
  referencesNote: string;
}

export function buildResumePlainText(input: ResumeDocInput): string {
  const cleanSkills = input.skills.map((s) => s.trim()).filter(Boolean);
  return [
    `${input.residentName.toUpperCase()}`,
    `${input.houseName} • Nashville, TN | ${input.phone} | ${input.email}`,
    '',
    `TARGET ROLE: ${input.targetRole}`,
    '',
    'PROFESSIONAL SUMMARY',
    input.summary.trim(),
    '',
    'CORE STRENGTHS & RE-ENTRY SKILLS',
    ...cleanSkills.map((s) => `• ${s}`),
    '',
    'EXPERIENCE & WORK HISTORY',
    input.experience.trim(),
    '',
    'ACCOUNTABILITY & REFERENCES',
    input.referencesNote.trim(),
    '',
    'Prepared with Dry Ground Recovery Housing Re-Entry Career Support (Nashville, TN).',
  ].join('\n');
}

export function buildDocsInsertTextBatch(content: string): {
  requests: Array<{ insertText: { location: { index: number }; text: string } }>;
} {
  return {
    requests: [
      {
        insertText: {
          location: { index: 1 },
          text: content,
        },
      },
    ],
  };
}

export function buildMeetingMinutesPlainText(params: {
  title: string;
  house: string;
  dateLabel: string;
  attendees: string;
  meetLink?: string;
  aiSummary: string;
  rawTranscript: string;
}): string {
  return [
    `DRY GROUND RECOVERY — HOUSE BUSINESS MEETING MINUTES`,
    `Meeting: ${params.title}`,
    `House: ${params.house} | Date: ${params.dateLabel}`,
    `Attendees: ${params.attendees || 'House Leadership & Residents'}`,
    ...(params.meetLink ? [`Google Meet Room: ${params.meetLink}`] : []),
    '',
    'EXECUTIVE SUMMARY & ACTION ITEMS',
    params.aiSummary.trim(),
    '',
    'CAPTURED MEETING TRANSCRIPT',
    params.rawTranscript.trim() || '(No raw transcript recorded)',
  ].join('\n');
}

export function extractActionItemsFromMinutes(text: string): string[] {
  const lines = text.split(/\r?\n/);
  const items: string[] = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    const bulletMatch = trimmed.match(/^(?:[-*•]|\d+[.)]|\[[ xX]?\])\s+(.*)$/);
    if (bulletMatch) {
      const candidate = bulletMatch[1].replace(/\*\*/g, '').trim();
      if (candidate.length >= 6 && candidate.length <= 160) {
        items.push(candidate);
      }
    }
  }
  return Array.from(new Set(items)).slice(0, 8);
}

export function buildIntakeFormBatchUpdate(houseOptions = ['Creekside House (3913 Creekside Dr)', 'Whitaker House (5169 Whitaker Dr)', 'Benzing House (83 Benzing Rd)']): {
  requests: Array<Record<string, unknown>>;
} {
  const items: Array<Record<string, unknown>> = [
    {
      title: 'Applicant Full Legal Name',
      questionItem: {
        question: { required: true, textQuestion: { paragraph: false } },
      },
    },
    {
      title: 'Preferred Dry Ground Nashville House',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: houseOptions.map((value) => ({ value })),
          },
        },
      },
    },
    {
      title: 'Clean / Sobriety Date & Current Fellowship (NA / AA / CA)',
      questionItem: {
        question: { required: true, textQuestion: { paragraph: false } },
      },
    },
    {
      title: 'Emergency Contact (Name, Relationship & Phone)',
      questionItem: {
        question: { required: true, textQuestion: { paragraph: false } },
      },
    },
    {
      title: 'Current Employment, Re-Entry Needs & Transportation Status',
      questionItem: {
        question: { required: false, textQuestion: { paragraph: true } },
      },
    },
    {
      title: 'House Rules Acknowledgement (Zero Tolerance, 10 PM Curfew, 5 Meetings/Week, Chores)',
      questionItem: {
        question: {
          required: true,
          choiceQuestion: {
            type: 'RADIO',
            options: [
              { value: 'I agree to abide by all Dry Ground Recovery House Rules' },
              { value: 'I need to review rules with House Manager before move-in' },
            ],
          },
        },
      },
    },
  ];

  return {
    requests: [
      {
        updateFormInfo: {
          info: {
            description:
              'Official resident intake & move-in application for Dry Ground Recovery men’s sober living homes in Nashville, TN (Creekside, Whitaker, Benzing).',
          },
          updateMask: 'description',
        },
      },
      ...items.map((item, index) => ({
        createItem: {
          item,
          location: { index },
        },
      })),
    ],
  };
}

export interface ParsedFormResponse {
  responseId: string;
  submittedAt: string;
  respondentEmail: string;
  answers: Array<{ questionId: string; question?: string; value: string }>;
}

export function parseGoogleFormResponses(raw: {
  responses?: Array<{
    responseId?: string;
    lastSubmittedTime?: string;
    respondentEmail?: string;
    answers?: Record<
      string,
      {
        questionId?: string;
        textAnswers?: { answers?: Array<{ value?: string }> };
      }
    >;
  }>;
}): ParsedFormResponse[] {
  return (raw.responses ?? []).map((resp, idx) => {
    const answersObj = resp.answers ?? {};
    const answers = Object.entries(answersObj).map(([qid, ans]) => ({
      questionId: ans.questionId || qid,
      value: (ans.textAnswers?.answers ?? [])
        .map((a) => a.value || '')
        .filter(Boolean)
        .join(', '),
    }));
    return {
      responseId: resp.responseId || `resp-${idx + 1}`,
      submittedAt: resp.lastSubmittedTime || '',
      respondentEmail: resp.respondentEmail || 'Applicant',
      answers,
    };
  });
}

// ---------------------------------------------------------------------------
// 1. GOOGLE TASKS API
// ---------------------------------------------------------------------------

export interface GoogleTaskList {
  id: string;
  title: string;
}

export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
}

export async function listGoogleTaskLists(accessToken: string): Promise<GoogleTaskList[]> {
  const data = await workspaceJsonFetch<{ items?: GoogleTaskList[] }>(
    'https://tasks.googleapis.com/tasks/v1/users/@me/lists?maxResults=20',
    accessToken
  );
  return data.items ?? [];
}

export async function ensureDryGroundTaskList(accessToken: string): Promise<GoogleTaskList> {
  const lists = await listGoogleTaskLists(accessToken);
  const existing = lists.find((l) => l.title.toLowerCase().includes('dry ground'));
  if (existing) return existing;
  return workspaceJsonFetch<GoogleTaskList>(
    'https://tasks.googleapis.com/tasks/v1/users/@me/lists',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ title: 'Dry Ground Recovery' }),
    }
  );
}

export async function listGoogleTasks(
  accessToken: string,
  taskListId = '@default'
): Promise<GoogleTaskItem[]> {
  const safeId = encodeURIComponent(taskListId.trim());
  const data = await workspaceJsonFetch<{ items?: GoogleTaskItem[] }>(
    `https://tasks.googleapis.com/tasks/v1/lists/${safeId}/tasks?showCompleted=true&maxResults=40`,
    accessToken
  );
  return data.items ?? [];
}

export async function createGoogleTask(
  accessToken: string,
  taskListId: string,
  params: { title: string; notes?: string; dueIso?: string }
): Promise<GoogleTaskItem> {
  const safeId = encodeURIComponent(taskListId.trim());
  return workspaceJsonFetch<GoogleTaskItem>(
    `https://tasks.googleapis.com/tasks/v1/lists/${safeId}/tasks`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        title: params.title.trim(),
        ...(params.notes ? { notes: params.notes.trim() } : {}),
        ...(params.dueIso ? { due: params.dueIso } : {}),
      }),
    }
  );
}

export async function toggleGoogleTaskStatus(
  accessToken: string,
  taskListId: string,
  task: GoogleTaskItem
): Promise<GoogleTaskItem> {
  const safeList = encodeURIComponent(taskListId.trim());
  const safeTask = encodeURIComponent(task.id.trim());
  const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
  return workspaceJsonFetch<GoogleTaskItem>(
    `https://tasks.googleapis.com/tasks/v1/lists/${safeList}/tasks/${safeTask}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({
        status: nextStatus,
        completed: nextStatus === 'completed' ? new Date().toISOString() : null,
      }),
    }
  );
}

// ---------------------------------------------------------------------------
// 2. GOOGLE CALENDAR API
// ---------------------------------------------------------------------------

export interface GoogleCalendarAttendee {
  email: string;
  displayName?: string;
  responseStatus?: 'needsAction' | 'declined' | 'tentative' | 'accepted';
  self?: boolean;
  organizer?: boolean;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  hangoutLink?: string;
  status?: string;
  organizer?: { email?: string; displayName?: string; self?: boolean };
  attendees?: GoogleCalendarAttendee[];
  conferenceData?: {
    entryPoints?: Array<{ entryPointType?: string; uri?: string; label?: string }>;
  };
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
}

export async function listUpcomingCalendarEvents(
  accessToken: string,
  maxResults = 12
): Promise<GoogleCalendarEvent[]> {
  const timeMin = encodeURIComponent(new Date().toISOString());
  const data = await workspaceJsonFetch<{ items?: GoogleCalendarEvent[] }>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&singleEvents=true&orderBy=startTime&maxResults=${maxResults}`,
    accessToken
  );
  return data.items ?? [];
}

export async function listCalendarEventsInRange(
  accessToken: string,
  timeMinIso: string,
  timeMaxIso: string,
  maxResults = 60
): Promise<GoogleCalendarEvent[]> {
  const minParam = encodeURIComponent(timeMinIso);
  const maxParam = encodeURIComponent(timeMaxIso);
  const data = await workspaceJsonFetch<{ items?: GoogleCalendarEvent[] }>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${minParam}&timeMax=${maxParam}&singleEvents=true&orderBy=startTime&maxResults=${maxResults}`,
    accessToken
  );
  return data.items ?? [];
}

export async function createGoogleCalendarEvent(
  accessToken: string,
  input: CalendarEventInput
): Promise<GoogleCalendarEvent> {
  const confParam = input.includeGoogleMeet ? '?conferenceDataVersion=1' : '';
  return workspaceJsonFetch<GoogleCalendarEvent>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events${confParam}`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(buildCalendarEventBody(input)),
    }
  );
}

export async function rsvpGoogleCalendarEvent(
  accessToken: string,
  eventId: string,
  attendees: GoogleCalendarAttendee[]
): Promise<GoogleCalendarEvent> {
  const safeId = encodeURIComponent(eventId.trim());
  const cleanAttendees = attendees.map((a) => ({
    email: a.email,
    ...(a.displayName ? { displayName: a.displayName } : {}),
    responseStatus: a.responseStatus ?? 'needsAction',
  }));
  return workspaceJsonFetch<GoogleCalendarEvent>(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${safeId}`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ attendees: cleanAttendees }),
    }
  );
}

// ---------------------------------------------------------------------------
// 3. GOOGLE MEET API
// ---------------------------------------------------------------------------

export interface GoogleMeetSpace {
  name: string;
  meetingUri: string;
  meetingCode: string;
}

export interface GoogleMeetConferenceRecord {
  name: string;
  startTime?: string;
  endTime?: string;
  space?: string;
}

export async function createInstantMeetSpace(accessToken: string): Promise<GoogleMeetSpace> {
  return workspaceJsonFetch<GoogleMeetSpace>(
    'https://meet.googleapis.com/v2/spaces',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({}),
    }
  );
}

export async function listRecentMeetConferences(
  accessToken: string
): Promise<GoogleMeetConferenceRecord[]> {
  const data = await workspaceJsonFetch<{ conferenceRecords?: GoogleMeetConferenceRecord[] }>(
    'https://meet.googleapis.com/v2/conferenceRecords?pageSize=8',
    accessToken
  );
  return data.conferenceRecords ?? [];
}

export async function fetchMeetTranscriptText(
  accessToken: string,
  conferenceRecordName: string
): Promise<string> {
  const safeName = conferenceRecordName.replace(/^\/+/, '');
  const listData = await workspaceJsonFetch<{
    transcripts?: Array<{ name: string; docsDestination?: { document?: string } }>;
  }>(`https://meet.googleapis.com/v2/${safeName}/transcripts`, accessToken);

  const first = listData.transcripts?.[0];
  if (!first?.name) {
    return '';
  }

  const entriesData = await workspaceJsonFetch<{
    transcriptEntries?: Array<{ participant?: string; text?: string; startTime?: string }>;
  }>(`https://meet.googleapis.com/v2/${first.name}/entries?pageSize=100`, accessToken);

  return (entriesData.transcriptEntries ?? [])
    .map((e) => `${e.participant || 'Speaker'}: ${e.text || ''}`)
    .join('\n');
}

// ---------------------------------------------------------------------------
// 4. GOOGLE CHAT API
// ---------------------------------------------------------------------------

export interface GoogleChatSpace {
  name: string;
  displayName?: string;
  spaceType?: string;
}

export interface GoogleChatMessage {
  name: string;
  text?: string;
  createTime?: string;
  sender?: { displayName?: string; name?: string };
}

export async function listGoogleChatSpaces(accessToken: string): Promise<GoogleChatSpace[]> {
  const data = await workspaceJsonFetch<{ spaces?: GoogleChatSpace[] }>(
    'https://chat.googleapis.com/v1/spaces?pageSize=25',
    accessToken
  );
  return data.spaces ?? [];
}

export async function listGoogleChatMessages(
  accessToken: string,
  spaceName: string
): Promise<GoogleChatMessage[]> {
  const cleanSpace = spaceName.replace(/^\/+/, '');
  const data = await workspaceJsonFetch<{ messages?: GoogleChatMessage[] }>(
    `https://chat.googleapis.com/v1/${cleanSpace}/messages?pageSize=20`,
    accessToken
  );
  return data.messages ?? [];
}

export async function postGoogleChatMessage(
  accessToken: string,
  spaceName: string,
  text: string
): Promise<GoogleChatMessage> {
  const cleanSpace = spaceName.replace(/^\/+/, '');
  return workspaceJsonFetch<GoogleChatMessage>(
    `https://chat.googleapis.com/v1/${cleanSpace}/messages`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ text: text.trim() }),
    }
  );
}

export async function createGoogleChatSpace(
  accessToken: string,
  displayName: string
): Promise<GoogleChatSpace> {
  return workspaceJsonFetch<GoogleChatSpace>(
    'https://chat.googleapis.com/v1/spaces',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        spaceType: 'SPACE',
        displayName: displayName.trim(),
      }),
    }
  );
}

// ---------------------------------------------------------------------------
// 5. GOOGLE FORMS API
// ---------------------------------------------------------------------------

export interface GoogleFormSummary {
  formId: string;
  title: string;
  responderUri: string;
  editUrl: string;
  questionCount: number;
}

export async function createDryGroundIntakeForm(
  accessToken: string,
  formTitle: string
): Promise<GoogleFormSummary> {
  const created = await workspaceJsonFetch<{
    formId: string;
    responderUri?: string;
    info?: { title?: string };
  }>('https://forms.googleapis.com/v1/forms', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      info: {
        title: formTitle.trim() || 'Dry Ground Recovery — Resident Intake Application',
        documentTitle: formTitle.trim() || 'Dry Ground Recovery — Resident Intake Application',
      },
    }),
  });

  const safeId = encodeURIComponent(created.formId.trim());
  await workspaceJsonFetch(
    `https://forms.googleapis.com/v1/forms/${safeId}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(buildIntakeFormBatchUpdate()),
    }
  );

  return {
    formId: created.formId,
    title: created.info?.title || formTitle,
    responderUri:
      created.responderUri || `https://docs.google.com/forms/d/${created.formId}/viewform`,
    editUrl: `https://docs.google.com/forms/d/${created.formId}/edit`,
    questionCount: 6,
  };
}

export async function getGoogleFormAndResponses(
  accessToken: string,
  formId: string
): Promise<{ form: GoogleFormSummary; responses: ParsedFormResponse[] }> {
  const safeId = encodeURIComponent(formId.trim());
  const [formMeta, rawResponses] = await Promise.all([
    workspaceJsonFetch<{
      formId: string;
      responderUri?: string;
      info?: { title?: string };
      items?: unknown[];
    }>(`https://forms.googleapis.com/v1/forms/${safeId}`, accessToken),
    workspaceJsonFetch<{ responses?: Array<Record<string, unknown>> }>(
      `https://forms.googleapis.com/v1/forms/${safeId}/responses`,
      accessToken
    ),
  ]);

  return {
    form: {
      formId: formMeta.formId,
      title: formMeta.info?.title || 'Google Form',
      responderUri:
        formMeta.responderUri || `https://docs.google.com/forms/d/${formMeta.formId}/viewform`,
      editUrl: `https://docs.google.com/forms/d/${formMeta.formId}/edit`,
      questionCount: formMeta.items?.length ?? 0,
    },
    responses: parseGoogleFormResponses(rawResponses as Parameters<typeof parseGoogleFormResponses>[0]),
  };
}

// ---------------------------------------------------------------------------
// 6. GOOGLE DOCS API
// ---------------------------------------------------------------------------

export interface GoogleDocResult {
  documentId: string;
  title: string;
  webViewLink: string;
}

export async function createGoogleDocWithText(
  accessToken: string,
  title: string,
  content: string
): Promise<GoogleDocResult> {
  const created = await workspaceJsonFetch<{ documentId: string; title: string }>(
    'https://docs.googleapis.com/v1/documents',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ title: title.trim() }),
    }
  );

  const safeId = encodeURIComponent(created.documentId.trim());
  await workspaceJsonFetch(
    `https://docs.googleapis.com/v1/documents/${safeId}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(buildDocsInsertTextBatch(content)),
    }
  );

  return {
    documentId: created.documentId,
    title: created.title,
    webViewLink: `https://docs.google.com/document/d/${created.documentId}/edit`,
  };
}

export async function readGoogleDocPlainText(
  accessToken: string,
  documentId: string
): Promise<{ title: string; text: string }> {
  const safeId = encodeURIComponent(documentId.trim());
  const doc = await workspaceJsonFetch<{
    title?: string;
    body?: {
      content?: Array<{
        paragraph?: { elements?: Array<{ textRun?: { content?: string } }> };
      }>;
    };
  }>(`https://docs.googleapis.com/v1/documents/${safeId}`, accessToken);

  const lines: string[] = [];
  for (const el of doc.body?.content ?? []) {
    const para = el.paragraph?.elements?.map((e) => e.textRun?.content || '').join('') || '';
    if (para) lines.push(para);
  }
  return { title: doc.title || 'Google Doc', text: lines.join('') };
}

// ---------------------------------------------------------------------------
// 7. GMAIL API
// ---------------------------------------------------------------------------

export interface GmailMessagePreview {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export async function listRecentGmailMessages(
  accessToken: string,
  query = '',
  maxResults = 8
): Promise<GmailMessagePreview[]> {
  const qParam = query.trim() ? `&q=${encodeURIComponent(query.trim())}` : '';
  const listData = await workspaceJsonFetch<{
    messages?: Array<{ id: string; threadId: string }>;
  }>(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}${qParam}`,
    accessToken
  );

  const ids = listData.messages ?? [];
  const details = await Promise.all(
    ids.slice(0, maxResults).map(async (m) => {
      const msg = await workspaceJsonFetch<{
        id: string;
        threadId: string;
        snippet?: string;
        payload?: { headers?: Array<{ name: string; value: string }> };
      }>(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
          m.id
        )}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        accessToken
      );
      const getHeader = (name: string) =>
        msg.payload?.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';
      return {
        id: msg.id,
        threadId: msg.threadId,
        subject: getHeader('Subject') || '(No subject)',
        from: getHeader('From') || 'Unknown sender',
        date: getHeader('Date') || '',
        snippet: msg.snippet || '',
      };
    })
  );

  return details;
}

export async function sendGmailMessage(
  accessToken: string,
  params: { to: string; subject: string; body: string; cc?: string }
): Promise<{ id: string; threadId: string }> {
  const raw = buildRawMimeEmail(params);
  return workspaceJsonFetch<{ id: string; threadId: string }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ raw }),
    }
  );
}

export async function createGmailDraft(
  accessToken: string,
  params: { to: string; subject: string; body: string; cc?: string }
): Promise<{ id: string }> {
  const raw = buildRawMimeEmail(params);
  return workspaceJsonFetch<{ id: string }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/drafts',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ message: { raw } }),
    }
  );
}

// ---------------------------------------------------------------------------
// 8. GOOGLE CONTACTS / PEOPLE API
// ---------------------------------------------------------------------------

export interface GoogleContactItem {
  resourceName: string;
  displayName: string;
  email: string;
  phone: string;
  organization: string;
  notes: string;
}

export async function listGoogleContacts(accessToken: string): Promise<GoogleContactItem[]> {
  const data = await workspaceJsonFetch<{
    connections?: Array<{
      resourceName?: string;
      names?: Array<{ displayName?: string }>;
      emailAddresses?: Array<{ value?: string }>;
      phoneNumbers?: Array<{ value?: string }>;
      organizations?: Array<{ name?: string; title?: string }>;
      biographies?: Array<{ value?: string }>;
    }>;
  }>(
    'https://people.googleapis.com/v1/people/me/connections?pageSize=30&personFields=names,emailAddresses,phoneNumbers,organizations,biographies',
    accessToken
  );

  return (data.connections ?? []).map((p, idx) => ({
    resourceName: p.resourceName || `people/${idx}`,
    displayName: p.names?.[0]?.displayName || 'Unnamed Contact',
    email: p.emailAddresses?.[0]?.value || '',
    phone: p.phoneNumbers?.[0]?.value || '',
    organization:
      [p.organizations?.[0]?.title, p.organizations?.[0]?.name].filter(Boolean).join(' • ') || '',
    notes: p.biographies?.[0]?.value || '',
  }));
}

export async function createGoogleContact(
  accessToken: string,
  params: {
    givenName: string;
    familyName?: string;
    email?: string;
    phone?: string;
    organization?: string;
    title?: string;
    notes?: string;
  }
): Promise<GoogleContactItem> {
  const payload: Record<string, unknown> = {
    names: [{ givenName: params.givenName.trim(), familyName: (params.familyName || '').trim() }],
  };
  if (params.email?.trim()) {
    payload.emailAddresses = [{ value: params.email.trim(), type: 'work' }];
  }
  if (params.phone?.trim()) {
    payload.phoneNumbers = [{ value: params.phone.trim(), type: 'mobile' }];
  }
  if (params.organization?.trim() || params.title?.trim()) {
    payload.organizations = [
      {
        name: params.organization?.trim() || 'Dry Ground Recovery',
        title: params.title?.trim() || 'Recovery Support',
      },
    ];
  }
  if (params.notes?.trim()) {
    payload.biographies = [{ value: params.notes.trim(), contentType: 'TEXT_PLAIN' }];
  }

  const created = await workspaceJsonFetch<{
    resourceName?: string;
    names?: Array<{ displayName?: string }>;
    emailAddresses?: Array<{ value?: string }>;
    phoneNumbers?: Array<{ value?: string }>;
    organizations?: Array<{ name?: string; title?: string }>;
    biographies?: Array<{ value?: string }>;
  }>('https://people.googleapis.com/v1/people:createContact', accessToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    resourceName: created.resourceName || `people/${Date.now()}`,
    displayName:
      created.names?.[0]?.displayName || `${params.givenName} ${params.familyName || ''}`.trim(),
    email: created.emailAddresses?.[0]?.value || params.email || '',
    phone: created.phoneNumbers?.[0]?.value || params.phone || '',
    organization:
      [created.organizations?.[0]?.title, created.organizations?.[0]?.name]
        .filter(Boolean)
        .join(' • ') || '',
    notes: created.biographies?.[0]?.value || params.notes || '',
  };
}
