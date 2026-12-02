import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Table2,
  Trash2,
  UploadCloud,
  Video,
} from 'lucide-react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { DryGroundLogo } from '../components/ScreenChrome';
import {
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from '../components/WorkspaceConfirmModal';
import { ChatRidesPanel } from '../components/workspace/ChatRidesPanel';
import { IntakeFormsPanel } from '../components/workspace/IntakeFormsPanel';
import { MeetCalendarPanel } from '../components/workspace/MeetCalendarPanel';
import { ReentryDocsGmailPanel } from '../components/workspace/ReentryDocsGmailPanel';
import { TasksContactsPanel } from '../components/workspace/TasksContactsPanel';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { ADMIN_DEMO_RESIDENTS } from '../data/nashvilleHandbookData';
import {
  appendRowsToSpreadsheet,
  buildAttendanceSheetRows,
  buildCompliancePacketHtml,
  buildCurfewUaSheetRows,
  buildRosterSheetRows,
  createDryGroundSpreadsheet,
  getSpreadsheetMetadata,
  listDriveFiles,
  readFirstOrSelectedSheet,
  trashDriveFile,
  uploadDocumentToDrive,
  type DriveFileSummary,
  type SheetPreviewData,
  type SpreadsheetMetadata,
} from '../lib/workspaceApi';
import type { WorkspaceProvider, WorkspaceTabId } from '../types';

const PROVIDER_LABELS: Record<WorkspaceProvider, { label: string; cls: string }> = {
  google_sheets: { label: 'Sheets', cls: 'bg-emerald-100 text-emerald-800' },
  google_drive: { label: 'Drive', cls: 'bg-sky-100 text-sky-800' },
  google_docs: { label: 'Docs', cls: 'bg-blue-100 text-blue-800' },
  google_forms: { label: 'Forms', cls: 'bg-purple-100 text-purple-800' },
  google_meet: { label: 'Meet', cls: 'bg-teal-100 text-teal-800' },
  gmail: { label: 'Gmail', cls: 'bg-rose-100 text-rose-800' },
  google_calendar: { label: 'Calendar', cls: 'bg-indigo-100 text-indigo-800' },
  google_tasks: { label: 'Tasks', cls: 'bg-amber-100 text-amber-800' },
  google_chat: { label: 'Chat', cls: 'bg-emerald-100 text-emerald-900' },
  google_contacts: { label: 'Contacts', cls: 'bg-cyan-100 text-cyan-800' },
};

const SUITE_TABS: Array<{
  id: WorkspaceTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'meet-calendar', label: 'Meet & Calendar', icon: Video },
  { id: 'chat-rides', label: 'Chat & Rides', icon: MessageSquare },
  { id: 'intake-forms', label: 'Intake Forms', icon: ClipboardList },
  { id: 'docs-gmail', label: 'Docs & Gmail', icon: Briefcase },
  { id: 'tasks-contacts', label: 'Tasks & Contacts', icon: CheckSquare },
  { id: 'sheets-drive', label: 'Sheets & Drive', icon: FileSpreadsheet },
];

export const WorkspaceHub: React.FC = () => {
  const {
    navigate,
    workspaceTab,
    setWorkspaceTab,
    showToast,
    rulesSigned,
    signatureName,
    attendanceLogs,
    curfewLogs,
    uaScreens,
    residentRequests,
    workspaceExports,
    recordWorkspaceExport,
  } = useApp();
  const {
    user,
    googleAccessToken,
    connectGoogleWorkspace,
    clearGoogleAccessToken,
  } = useAuth();

  const [sheetsSubTab, setSheetsSubTab] = useState<'sheets' | 'drive'>('sheets');
  const [connecting, setConnecting] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  const [spreadsheets, setSpreadsheets] = useState<DriveFileSummary[]>([]);
  const [driveFiles, setDriveFiles] = useState<DriveFileSummary[]>([]);
  const [selectedMeta, setSelectedMeta] = useState<SpreadsheetMetadata | null>(null);
  const [sheetPreview, setSheetPreview] = useState<SheetPreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [pendingConfirm, setPendingConfirm] = useState<WorkspaceConfirmRequest | null>(null);

  const handleTokenError = useCallback(
    (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Google Workspace request failed.';
      if (msg === 'GOOGLE_TOKEN_EXPIRED') {
        clearGoogleAccessToken();
        setStatusError(
          'Your Google Workspace session expired. Click "Sign in with Google" to reconnect.'
        );
        showToast('Session expired — please sign in with Google again');
      } else {
        setStatusError(msg);
        showToast(msg);
      }
    },
    [clearGoogleAccessToken, showToast]
  );

  const refreshWorkspaceFiles = useCallback(
    async (tokenOverride?: string | null) => {
      const token = tokenOverride ?? googleAccessToken;
      if (!token) return;
      setLoadingList(true);
      setStatusError(null);
      try {
        const [sheetsList, allFiles] = await Promise.all([
          listDriveFiles(token, searchQuery, true),
          listDriveFiles(token, searchQuery, false),
        ]);
        setSpreadsheets(sheetsList);
        setDriveFiles(allFiles);
      } catch (err) {
        handleTokenError(err);
      } finally {
        setLoadingList(false);
      }
    },
    [googleAccessToken, searchQuery, handleTokenError]
  );

  useEffect(() => {
    if (googleAccessToken) {
      void refreshWorkspaceFiles(googleAccessToken);
    }
  }, [googleAccessToken]);

  const handleConnectGoogle = async () => {
    setConnecting(true);
    setStatusError(null);
    try {
      const token = await connectGoogleWorkspace();
      if (token) {
        showToast('Connected to Google Workspace Suite');
        await refreshWorkspaceFiles(token);
      } else {
        setStatusError(
          'Google sign-in completed, but Workspace permissions were not granted. Try again.'
        );
      }
    } catch (err) {
      handleTokenError(err);
    } finally {
      setConnecting(false);
    }
  };

  const handleInspectSpreadsheet = async (spreadsheetId: string, preferredTab?: string) => {
    if (!googleAccessToken) return;
    setLoadingPreview(true);
    setStatusError(null);
    try {
      const meta = await getSpreadsheetMetadata(googleAccessToken, spreadsheetId);
      setSelectedMeta(meta);
      const preview = await readFirstOrSelectedSheet(
        googleAccessToken,
        spreadsheetId,
        preferredTab ?? meta.sheets[0]?.title
      );
      setSheetPreview(preview);
    } catch (err) {
      handleTokenError(err);
    } finally {
      setLoadingPreview(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setBusyAction(true);
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
    } catch (err) {
      handleTokenError(err);
      setPendingConfirm(null);
    } finally {
      setBusyAction(false);
    }
  };

  const requestExportFullWorkbook = () => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to export to Google Sheets');
      return;
    }
    const stamp = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const title = `Dry Ground Recovery — House Ops (${stamp})`;
    const rosterRows = buildRosterSheetRows(ADMIN_DEMO_RESIDENTS);
    const attendanceRows = buildAttendanceSheetRows(attendanceLogs);
    const { curfewRows, uaRows } = buildCurfewUaSheetRows(curfewLogs, uaScreens);

    setPendingConfirm({
      title: 'Create New Google Spreadsheet?',
      description:
        'Creates a 4-tab spreadsheet in your Google Drive containing the Resident Roster, Meeting Slips, Curfew Muster Ledger, and 12-Panel UA Custody Log. Private resident journals are strictly excluded.',
      targetName: `${title} (4 tabs • ${
        rosterRows.length + attendanceRows.length + curfewRows.length + uaRows.length - 4
      } records)`,
      confirmLabel: 'Create in Google Sheets',
      onConfirm: async () => {
        const created = await createDryGroundSpreadsheet(googleAccessToken, title, [
          { title: 'Resident Roster', rows: rosterRows },
          { title: 'Meeting Attendance', rows: attendanceRows },
          { title: 'Curfew Muster', rows: curfewRows },
          { title: 'Rapid UA Log', rows: uaRows },
        ]);
        recordWorkspaceExport({
          provider: 'google_sheets',
          fileId: created.spreadsheetId,
          fileName: created.title,
          webViewLink: created.spreadsheetUrl,
          exportType: 'House Ops 4-Tab Workbook',
          rowCount: created.rowCount,
        });
        showToast('Created House Ops workbook in Google Sheets');
        await refreshWorkspaceFiles(googleAccessToken);
        await handleInspectSpreadsheet(created.spreadsheetId, 'Resident Roster');
      },
    });
  };

  const requestAppendAttendanceToSelected = () => {
    if (!googleAccessToken || !sheetPreview) return;
    const rows = buildAttendanceSheetRows(attendanceLogs).slice(1);
    setPendingConfirm({
      title: 'Append Meeting Attendance Rows?',
      description:
        'Appends your verified AA/NA/CA meeting slips to the end of the selected tab in your existing Google Spreadsheet without overwriting existing cells.',
      targetName: `${sheetPreview.spreadsheetTitle} -> Tab "${sheetPreview.sheetTitle}" (${rows.length} rows)`,
      confirmLabel: 'Append Rows',
      onConfirm: async () => {
        const res = await appendRowsToSpreadsheet(
          googleAccessToken,
          sheetPreview.spreadsheetId,
          sheetPreview.sheetTitle,
          rows
        );
        recordWorkspaceExport({
          provider: 'google_sheets',
          fileId: sheetPreview.spreadsheetId,
          fileName: `${sheetPreview.spreadsheetTitle} (${sheetPreview.sheetTitle})`,
          webViewLink: res.spreadsheetUrl,
          exportType: 'Appended Attendance Slips',
          rowCount: res.updatedRows,
        });
        showToast(`Appended ${res.updatedRows} attendance rows to "${sheetPreview.sheetTitle}"`);
        await handleInspectSpreadsheet(sheetPreview.spreadsheetId, sheetPreview.sheetTitle);
      },
    });
  };

  const requestArchiveCompliancePacket = () => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to archive documents to Drive');
      return;
    }
    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = `Dry Ground NARR Compliance Packet — ${stamp}`;
    const htmlContent = buildCompliancePacketHtml({
      residentName: user?.displayName || signatureName || 'Jordan Davis',
      house: 'Creekside House (3913 Creekside Dr)',
      rulesSigned,
      signatureName,
      attendanceCount: attendanceLogs.filter((a) => a.verified).length,
      curfewLogs,
      uaScreens,
      requests: residentRequests,
    });

    setPendingConfirm({
      title: 'Archive NARR Compliance Packet to Google Drive?',
      description:
        'Creates a formatted Google Doc inside your "Dry Ground Recovery" folder in Google Drive with your house rules signature status, curfew muster, and rapid UA log.',
      targetName: `Google Drive / Dry Ground Recovery / ${fileName}`,
      confirmLabel: 'Save to Google Drive',
      onConfirm: async () => {
        const uploaded = await uploadDocumentToDrive(
          googleAccessToken,
          fileName,
          'text/html',
          htmlContent,
          true
        );
        recordWorkspaceExport({
          provider: 'google_drive',
          fileId: uploaded.id,
          fileName: uploaded.name,
          webViewLink:
            uploaded.webViewLink || `https://docs.google.com/document/d/${uploaded.id}/edit`,
          exportType: 'NARR Compliance Google Doc',
          rowCount: curfewLogs.length + uaScreens.length,
        });
        showToast('Archived NARR Compliance Packet to Google Drive');
        await refreshWorkspaceFiles(googleAccessToken);
      },
    });
  };

  const requestTrashDriveFile = (file: DriveFileSummary) => {
    if (!googleAccessToken) return;
    setPendingConfirm({
      title: 'Move Google Drive File to Trash?',
      description:
        'Moves the selected file into your Google Drive Trash. You can restore it from Google Drive Trash within 30 days.',
      targetName: file.name,
      confirmLabel: 'Move to Trash',
      destructive: true,
      onConfirm: async () => {
        await trashDriveFile(googleAccessToken, file.id);
        showToast(`Moved "${file.name}" to Google Drive Trash`);
        if (sheetPreview?.spreadsheetId === file.id) {
          setSheetPreview(null);
          setSelectedMeta(null);
        }
        await refreshWorkspaceFiles(googleAccessToken);
      },
    });
  };

  return (
    <div className="w-full h-full bg-[#F6F3EC] text-slate-900 flex flex-col overflow-hidden relative">
      {/* Top Header */}
      <header className="px-5 py-4 border-b border-stone-200/80 bg-[#F6F3EC] flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#102E24] p-1 flex items-center justify-center shrink-0">
            <DryGroundLogo className="w-full h-full rounded-lg" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3D6857]">
              Dry Ground Recovery • Connected Operations
            </p>
            <h1 className="font-newsreader text-2xl font-medium text-[#102E24] leading-tight">
              Google Workspace Suite
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => navigate('curfew-ua-ops', 'push')}
            className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-[#102E24] hover:bg-stone-50 transition cursor-pointer"
          >
            Curfew &amp; UA Ops
          </button>
          <button
            type="button"
            onClick={() => navigate('admin-dashboard', 'push_back')}
            className="px-3 py-2 rounded-xl bg-[#102E24] text-white text-xs font-bold hover:bg-[#1A4335] transition cursor-pointer"
          >
            House Overview
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4">
        {/* Connection & Security Banner */}
        <section className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                {googleAccessToken
                  ? `Connected as ${user?.email || 'Google Account'}`
                  : 'Connect Google Workspace Suite'}
              </span>
              <span className="text-[11px] text-stone-500">
                Meet • Calendar • Chat • Forms • Docs • Gmail • Tasks • Contacts • Sheets &amp; Drive
              </span>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Coordinate housemates &amp; rides, transcribe virtual admin meetings, run resident
              intake forms, build re-entry resumes, and sync daily tasks with explicit confirmation
              before every write.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {!googleAccessToken ? (
              <GoogleSignInButton
                onClick={handleConnectGoogle}
                loading={connecting}
                label={user ? 'Reconnect Google Workspace' : 'Sign in with Google'}
              />
            ) : (
              <GoogleSignInButton
                onClick={handleConnectGoogle}
                loading={connecting}
                compact
                label="Switch Account"
              />
            )}
          </div>
        </section>

        {statusError && (
          <div
            role="alert"
            className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950 font-medium flex items-center justify-between gap-2"
          >
            <span>{statusError}</span>
            <button
              type="button"
              onClick={() => setStatusError(null)}
              className="text-[11px] font-bold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary 6-Tab Workspace Suite Bar */}
        <nav
          aria-label="Google Workspace Tools"
          role="tablist"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-white border border-stone-200 shadow-sm"
        >
          {SUITE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setWorkspaceTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer ${
                  active
                    ? 'bg-[#102E24] text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Suite Panel */}
        {workspaceTab === 'meet-calendar' && (
          <MeetCalendarPanel
            onRequireConfirm={setPendingConfirm}
            onApiError={handleTokenError}
          />
        )}

        {workspaceTab === 'chat-rides' && (
          <ChatRidesPanel
            onRequireConfirm={setPendingConfirm}
            onApiError={handleTokenError}
          />
        )}

        {workspaceTab === 'intake-forms' && (
          <IntakeFormsPanel
            onRequireConfirm={setPendingConfirm}
            onApiError={handleTokenError}
          />
        )}

        {workspaceTab === 'docs-gmail' && (
          <ReentryDocsGmailPanel
            onRequireConfirm={setPendingConfirm}
            onApiError={handleTokenError}
          />
        )}

        {workspaceTab === 'tasks-contacts' && (
          <TasksContactsPanel
            onRequireConfirm={setPendingConfirm}
            onApiError={handleTokenError}
          />
        )}

        {workspaceTab === 'sheets-drive' && (
          <div className="space-y-4">
            {/* Sub-tab & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-2xl bg-white border border-stone-200 shadow-sm self-start">
                <button
                  type="button"
                  onClick={() => setSheetsSubTab('sheets')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                    sheetsSubTab === 'sheets'
                      ? 'bg-[#102E24] text-white shadow-sm'
                      : 'text-stone-600 hover:text-slate-900'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  Google Sheets ({spreadsheets.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSheetsSubTab('drive')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                    sheetsSubTab === 'drive'
                      ? 'bg-[#102E24] text-white shadow-sm'
                      : 'text-stone-600 hover:text-slate-900'
                  }`}
                >
                  <HardDrive className="w-4 h-4" />
                  Google Drive ({driveFiles.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void refreshWorkspaceFiles();
                  }}
                  className="flex items-center gap-2 bg-white border border-stone-200 rounded-2xl px-3 py-2 w-full sm:w-64 shadow-sm"
                >
                  <Search className="w-4 h-4 text-stone-400 shrink-0" />
                  <input
                    type="text"
                    aria-label="Filter Drive files or sheets"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter Drive files or sheets..."
                    className="bg-transparent text-xs text-slate-900 placeholder-stone-400 focus:outline-none w-full"
                  />
                </form>
                {googleAccessToken && (
                  <button
                    type="button"
                    onClick={() => refreshWorkspaceFiles()}
                    disabled={loadingList}
                    className="px-3 py-2 rounded-xl bg-[#EAF0EB] hover:bg-[#DCE7DE] text-[#102E24] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                )}
              </div>
            </div>

            {sheetsSubTab === 'sheets' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={requestExportFullWorkbook}
                    className="text-left bg-white hover:bg-[#FAF8F4] rounded-3xl p-4 border border-stone-200/90 shadow-sm transition space-y-2 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                        <FileSpreadsheet className="w-5 h-5" />
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        4 Tabs
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#102E24] group-hover:underline">
                      Export House Ops Workbook
                    </h3>
                    <p className="text-[11px] text-stone-600 leading-relaxed">
                      Creates a Google Sheet with Resident Roster ({ADMIN_DEMO_RESIDENTS.length}),
                      Meeting Slips ({attendanceLogs.length}), Curfew Muster ({curfewLogs.length}),
                      and UA Log ({uaScreens.length}).
                    </p>
                  </button>

                  <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm flex flex-col justify-between space-y-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="w-9 h-9 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center">
                          <Table2 className="w-5 h-5" />
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                          Live Preview
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#102E24]">
                        Append to an Existing Sheet
                      </h3>
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        Select any spreadsheet below to inspect its real tab names and append
                        verified meeting slips without overwriting existing rows.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!sheetPreview || !googleAccessToken}
                      onClick={requestAppendAttendanceToSelected}
                      className="w-full py-2 px-3 rounded-xl bg-[#EAF0EB] hover:bg-[#DCE7DE] disabled:opacity-45 text-[#102E24] text-xs font-bold transition cursor-pointer"
                    >
                      {sheetPreview
                        ? `Append Slips to "${sheetPreview.sheetTitle}"`
                        : 'Select a Spreadsheet Below First'}
                    </button>
                  </div>
                </div>

                {/* User Spreadsheets */}
                <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#102E24]">Your Google Spreadsheets</h3>
                    {googleAccessToken && (
                      <span className="text-[11px] text-stone-500">
                        Click any sheet to inspect tabs &amp; rows
                      </span>
                    )}
                  </div>

                  {!googleAccessToken ? (
                    <div className="rounded-2xl bg-[#FAF8F4] border border-dashed border-stone-300 p-5 text-center space-y-2.5">
                      <p className="text-xs font-semibold text-stone-700">
                        Connect your Google account to browse and edit your Google Sheets.
                      </p>
                      <GoogleSignInButton onClick={handleConnectGoogle} loading={connecting} />
                    </div>
                  ) : spreadsheets.length === 0 ? (
                    <p className="text-xs text-stone-500 py-5 text-center">
                      {loadingList
                        ? 'Loading your Google Spreadsheets...'
                        : 'No spreadsheets found yet. Use "Export House Ops Workbook" above.'}
                    </p>
                  ) : (
                    <div className="divide-y divide-stone-100">
                      {spreadsheets.map((sheet) => (
                        <div
                          key={sheet.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <button
                            type="button"
                            onClick={() => handleInspectSpreadsheet(sheet.id)}
                            className="flex items-center gap-2.5 text-left min-w-0 flex-1 group cursor-pointer"
                          >
                            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                              <FileSpreadsheet className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#102E24] truncate group-hover:underline">
                                {sheet.name}
                              </p>
                              <p className="text-[10px] text-stone-500">
                                Modified{' '}
                                {sheet.modifiedTime
                                  ? new Date(sheet.modifiedTime).toLocaleDateString()
                                  : 'Recently'}
                              </p>
                            </div>
                          </button>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleInspectSpreadsheet(sheet.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#EAF0EB] hover:bg-[#DCE7DE] text-[#102E24] text-[11px] font-bold transition cursor-pointer"
                            >
                              Preview
                            </button>
                            {sheet.webViewLink && (
                              <a
                                href={sheet.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${sheet.name} in Google Sheets`}
                                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {loadingPreview && (
                  <div className="bg-white rounded-3xl p-5 border border-stone-200 text-xs text-stone-500 text-center">
                    Reading live spreadsheet tabs &amp; cells...
                  </div>
                )}

                {sheetPreview && !loadingPreview && (
                  <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-[#102E24]">
                          {sheetPreview.spreadsheetTitle}
                        </h3>
                        <p className="text-[11px] text-stone-500">Range: {sheetPreview.range}</p>
                      </div>
                      {selectedMeta && selectedMeta.sheets.length > 1 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {selectedMeta.sheets.map((tab) => (
                            <button
                              key={tab.sheetId}
                              type="button"
                              onClick={() =>
                                handleInspectSpreadsheet(selectedMeta.spreadsheetId, tab.title)
                              }
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                sheetPreview.sheetTitle === tab.title
                                  ? 'bg-[#102E24] text-white'
                                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                              }`}
                            >
                              {tab.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {sheetPreview.rows.length === 0 ? (
                      <p className="text-xs text-stone-500 py-4 text-center">
                        This tab currently has no populated rows.
                      </p>
                    ) : (
                      <div className="overflow-x-auto border border-stone-200 rounded-2xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-[#FAF8F4]">
                            <tr>
                              {sheetPreview.rows[0].map((header, idx) => (
                                <th
                                  key={idx}
                                  className="py-2 px-3 font-bold text-[#102E24] border-b border-stone-200 whitespace-nowrap"
                                >
                                  {header || `Col ${idx + 1}`}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {sheetPreview.rows.slice(1, 15).map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-stone-50">
                                {sheetPreview.rows[0].map((_, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="py-2 px-3 text-stone-700 whitespace-nowrap"
                                  >
                                    {row[cIdx] ?? ''}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <UploadCloud className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#102E24]">
                        Archive NARR Compliance &amp; Intake Packet
                      </h3>
                      <p className="text-[11px] text-stone-600 mt-0.5">
                        Saves a formatted Google Doc in your &ldquo;Dry Ground Recovery&rdquo; Drive
                        folder with handbook signature, curfew muster, and UA screen custody log.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={requestArchiveCompliancePacket}
                    className="px-4 py-2.5 rounded-xl bg-[#102E24] hover:bg-[#1A4335] text-white text-xs font-bold shrink-0 transition cursor-pointer"
                  >
                    Archive Packet to Drive
                  </button>
                </div>

                <div className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
                      <FolderOpen className="w-4 h-4 text-[#3D6857]" />
                      Recent Google Drive Files
                    </h3>
                    <span className="text-[11px] text-stone-500">{driveFiles.length} items</span>
                  </div>

                  {!googleAccessToken ? (
                    <div className="rounded-2xl bg-[#FAF8F4] border border-dashed border-stone-300 p-5 text-center space-y-2.5">
                      <p className="text-xs font-semibold text-stone-700">
                        Sign in with Google to view, archive, and organize Dry Ground files in Drive.
                      </p>
                      <GoogleSignInButton onClick={handleConnectGoogle} loading={connecting} />
                    </div>
                  ) : driveFiles.length === 0 ? (
                    <p className="text-xs text-stone-500 py-5 text-center">
                      {loadingList ? 'Loading Google Drive files...' : 'No matching Drive files.'}
                    </p>
                  ) : (
                    <div className="divide-y divide-stone-100">
                      {driveFiles.map((file) => (
                        <div
                          key={file.id}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-8 h-8 rounded-xl bg-[#FAF8F4] border border-stone-200 text-[#102E24] flex items-center justify-center shrink-0">
                              {file.mimeType.includes('spreadsheet') ? (
                                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                              ) : (
                                <FileText className="w-4 h-4 text-sky-700" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#102E24] truncate">
                                {file.name}
                              </p>
                              <p className="text-[10px] text-stone-500 truncate">
                                {file.modifiedTime
                                  ? `Updated ${new Date(file.modifiedTime).toLocaleDateString()}`
                                  : 'Google Drive File'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-[11px] font-semibold inline-flex items-center gap-1 transition"
                              >
                                <span>Open</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => requestTrashDriveFile(file)}
                              aria-label={`Move ${file.name} to Trash`}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Activity Audit Bar Across All 9 Google Workspace Services */}
        <section className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#102E24]">Workspace Activity &amp; Audit Ledger</h3>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold">
              {workspaceExports.length} Logged
            </span>
          </div>

          {workspaceExports.length === 0 ? (
            <p className="text-xs text-stone-500">
              Confirmed Google Meet rooms, Calendar events, Intake Forms, Re-Entry Resumes, Gmail
              messages, Tasks, Contacts, Sheets, and Drive packets appear here with quick links.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {workspaceExports.slice(0, 6).map((item) => {
                const meta = PROVIDER_LABELS[item.provider] ?? PROVIDER_LABELS.google_drive;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl p-3 bg-[#FAF8F4] border border-stone-200/80 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${meta.cls}`}>
                        {meta.label}
                      </span>
                      <span className="text-[10px] text-stone-400">{item.createdAtLabel}</span>
                    </div>
                    <p className="text-xs font-bold text-[#102E24] truncate">{item.fileName}</p>
                    <div className="flex items-center justify-between text-[11px] text-stone-600">
                      <span className="truncate">{item.exportType}</span>
                      {item.webViewLink && (
                        <a
                          href={item.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#102E24] hover:underline inline-flex items-center gap-0.5 shrink-0"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-stone-100 flex items-center gap-2 text-[11px] text-stone-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Resident private daily journals and AI Coach conversations remain strictly private and
              are never shared to Google Workspace.
            </span>
          </div>
        </section>
      </main>

      <WorkspaceConfirmModal
        request={pendingConfirm}
        busy={busyAction}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={executeConfirmedAction}
      />
    </div>
  );
};
