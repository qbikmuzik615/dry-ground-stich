import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Copy,
  DatabaseZap,
  ExternalLink,
  FilePlus2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  createDryGroundIntakeForm,
  getGoogleFormAndResponses,
  type GoogleFormSummary,
  type ParsedFormResponse,
} from '../../lib/workspaceSuiteApi';

interface IntakeFormsPanelProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

const SAMPLE_GOOGLE_FORM_BATCH: ParsedFormResponse[] = [
  {
    responseId: 'gf-nash-2026-01',
    submittedAt: '2026-12-02T14:20:00Z',
    respondentEmail: 'nathan.cole@example.com',
    answers: [
      { questionId: 'q1', question: 'Applicant Full Legal Name', value: 'Nathan Cole' },
      { questionId: 'q2', question: 'Preferred House Location', value: 'Creekside House (3913 Creekside Dr)' },
      { questionId: 'q3', question: 'Clean / Sobriety Date & Fellowship', value: '2026-11-18 • NA' },
      { questionId: 'q4', question: 'Emergency Contact', value: 'Rachel Cole (Sister) • (615) 555-0182' },
      { questionId: 'q5', question: 'Employment & Transportation Needs', value: 'Starting carpentry crew in Antioch; needs WeGo pass' },
      { questionId: 'q6', question: 'Dry Ground House Rules Acknowledgement', value: 'Yes, I agree to curfew, chores, meetings & UA testing' },
    ],
  },
  {
    responseId: 'gf-nash-2026-02',
    submittedAt: '2026-12-02T15:05:00Z',
    respondentEmail: 'isaiah.grant@example.com',
    answers: [
      { questionId: 'q1', question: 'Applicant Full Legal Name', value: 'Isaiah Grant' },
      { questionId: 'q2', question: 'Preferred House Location', value: 'Benzing House (83 Benzing Rd)' },
      { questionId: 'q3', question: 'Clean / Sobriety Date & Fellowship', value: '2026-11-29 • AA' },
      { questionId: 'q4', question: 'Emergency Contact', value: 'Thomas Grant (Father) • (615) 555-0145' },
      { questionId: 'q5', question: 'Employment & Transportation Needs', value: 'Seeking restaurant prep work & Tennessee ID help' },
      { questionId: 'q6', question: 'Dry Ground House Rules Acknowledgement', value: 'Pending in-person orientation' },
    ],
  },
];

export const IntakeFormsPanel: React.FC<IntakeFormsPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { showToast, recordWorkspaceExport, ingestGoogleFormResponses, navigate } = useApp();
  const { googleAccessToken } = useAuth();

  const [formTitle, setFormTitle] = useState(
    'Dry Ground Recovery — Resident Intake & Move-In Application'
  );
  const [formIdInput, setFormIdInput] = useState('');
  const [activeForm, setActiveForm] = useState<GoogleFormSummary | null>(null);
  const [responses, setResponses] = useState<ParsedFormResponse[]>([]);
  const [loadingResponses, setLoadingResponses] = useState(false);
  const [lastSyncStats, setLastSyncStats] = useState<{
    addedCount: number;
    skippedCount: number;
  } | null>(null);

  const handleCreateIntakeForm = () => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create a live Google Form.');
      return;
    }
    const cleanTitle = formTitle.trim() || 'Dry Ground Recovery — Resident Intake Application';
    onRequireConfirm({
      title: 'Create Dry Ground Intake Google Form?',
      description:
        'Creates a live Google Form in your Google Drive pre-populated with 6 intake questions (Legal Name, House Selection: Creekside/Whitaker/Benzing, Sobriety Date & Fellowship, Emergency Contact, Re-Entry Needs, and House Rules Acknowledgement).',
      targetName: cleanTitle,
      confirmLabel: 'Create Google Form',
      onConfirm: async () => {
        try {
          const created = await createDryGroundIntakeForm(googleAccessToken, cleanTitle);
          setActiveForm(created);
          setFormIdInput(created.formId);
          setResponses([]);
          setLastSyncStats(null);
          recordWorkspaceExport({
            provider: 'google_forms',
            fileId: created.formId,
            fileName: created.title,
            webViewLink: created.responderUri,
            exportType: 'Intake Google Form',
            rowCount: created.questionCount,
          });
          showToast('Dry Ground Intake Google Form created & ready to share!');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleLoadFormResponses = async (overrideId?: string) => {
    const targetId = (overrideId ?? formIdInput).trim();
    if (!targetId) {
      showToast('Enter a Google Form ID or create a new Dry Ground Intake Form first.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to inspect live Google Form responses.');
      return;
    }
    setLoadingResponses(true);
    try {
      const { form, responses: list } = await getGoogleFormAndResponses(
        googleAccessToken,
        targetId
      );
      setActiveForm(form);
      setResponses(list);
      showToast(`Loaded ${list.length} intake response(s) from Google Forms`);
    } catch (err) {
      onApiError(err);
    } finally {
      setLoadingResponses(false);
    }
  };

  const handleSyncToApp = (batch: ParsedFormResponse[] = responses) => {
    if (batch.length === 0) {
      showToast('Load Google Form responses first before syncing.');
      return;
    }
    const result = ingestGoogleFormResponses(batch);
    setLastSyncStats(result);
  };

  const handleLoadAndSyncSampleBatch = () => {
    setResponses(SAMPLE_GOOGLE_FORM_BATCH);
    const result = ingestGoogleFormResponses(SAMPLE_GOOGLE_FORM_BATCH);
    setLastSyncStats(result);
  };

  const copyResponderLink = async () => {
    if (!activeForm?.responderUri) return;
    try {
      await navigator.clipboard.writeText(activeForm.responderUri);
      showToast('Applicant form link copied to clipboard');
    } catch {
      showToast('Open the applicant link directly using the button next to it');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Create Official Dry Ground Intake Form */}
      <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
            <FilePlus2 className="w-4 h-4 text-purple-700" />
            <span>Resident Intake Google Form Builder</span>
          </h2>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Generate a live, shareable Google Form. Responses automatically map into your Resident
            Roster, Occupancy KPIs, and $350 Move-In Venmo Billing Ledger.
          </p>
        </div>

        <div>
          <label
            htmlFor="intake-form-title"
            className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1"
          >
            Form Title
          </label>
          <input
            id="intake-form-title"
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
        </div>

        <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-3 space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Mapped Intake Fields → Live App Tables (6)
          </p>
          <ol className="list-decimal pl-4 text-[11px] text-slate-700 space-y-1">
            <li>Applicant Full Legal Name → Resident Roster &amp; Venmo Handle</li>
            <li>Preferred House → Creekside / Whitaker / Benzing Occupancy</li>
            <li>Sobriety Date &amp; Fellowship → Recovery Profile</li>
            <li>Emergency Contact → Resident 360 Drawer</li>
            <li>Employment &amp; Re-Entry Needs → Case Management Notes</li>
            <li>House Rules Acknowledgement → Compliance Status + $350 Move-In Invoice</li>
          </ol>
        </div>

        <button
          type="button"
          onClick={handleCreateIntakeForm}
          className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          <span>Create Live Intake Google Form</span>
        </button>

        {activeForm && (
          <div className="rounded-xl bg-purple-50 border border-purple-200 p-3 space-y-2">
            <p className="text-xs font-bold text-purple-950 truncate">{activeForm.title}</p>
            <p className="text-[10px] font-mono text-purple-800 break-all">
              Form ID: {activeForm.formId}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <a
                href={activeForm.responderUri}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold inline-flex items-center gap-1"
              >
                <span>Open Applicant Form</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={copyResponderLink}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-300 text-purple-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                <span>Copy Link</span>
              </button>
              <a
                href={activeForm.editUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-white border border-purple-300 text-purple-900 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <span>Edit in Forms</span>
              </a>
            </div>
          </div>
        )}
      </section>

      {/* Right: Live Intake Form Responses Reader + Live Backend App Population */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-emerald-700" />
              <span>Intake Pipeline → Live Roster, Reports &amp; Billing</span>
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Pull submissions from Google Forms API and sync them directly into the Executive
              Dashboard, Occupancy Reports, and Venmo Rent Ledger.
            </p>
          </div>
          <button
            type="button"
            data-testid="demo-sync-forms-btn"
            onClick={handleLoadAndSyncSampleBatch}
            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demo Sync (2 Sample Forms)</span>
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Google Form ID"
            value={formIdInput}
            onChange={(e) => setFormIdInput(e.target.value)}
            placeholder="Paste live Google Form ID..."
            className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900 font-mono"
          />
          <button
            type="button"
            disabled={loadingResponses}
            onClick={() => handleLoadFormResponses()}
            className="px-3.5 py-2 rounded-xl bg-[#102E24] hover:bg-[#1B4637] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingResponses ? 'animate-spin' : ''}`} />
            <span>Load Live Responses</span>
          </button>
        </div>

        {/* Connected Sync Action Bar */}
        {responses.length > 0 && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-emerald-950">
              <p className="font-bold flex items-center gap-1.5">
                <DatabaseZap className="w-4 h-4 text-emerald-700" />
                <span>{responses.length} Intake Response(s) Ready</span>
              </p>
              <p className="text-[11px] text-emerald-800">
                Syncing creates resident profiles, sets house occupancy, and opens $350 move-in
                invoices.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSyncToApp(responses)}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sync to Roster, Admin &amp; Billing</span>
            </button>
          </div>
        )}

        {/* Post-Sync Confirmation with 1-click navigation */}
        {lastSyncStats && (
          <div
            data-testid="forms-sync-banner"
            className="rounded-xl bg-[#102E24] text-white p-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="text-xs">
              <p className="font-bold">
                Pipeline Synced: {lastSyncStats.addedCount} new applicant(s) populated
                {lastSyncStats.skippedCount > 0
                  ? ` (${lastSyncStats.skippedCount} already synced)`
                  : ''}
              </p>
              <p className="text-[11px] text-emerald-200">
                Admin Roster, Occupancy KPIs, and Venmo Rent Ledger are updated live.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('admin-dashboard', 'none')}
                className="px-3 py-1.5 rounded-lg bg-white text-[#102E24] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => navigate('reports-finance', 'none')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Open Billing</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        {responses.length === 0 ? (
          <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-4 text-xs text-stone-500 space-y-1.5">
            <p className="font-semibold text-slate-700">No form responses loaded yet.</p>
            <p>
              Create or paste a live Google Form ID above, or click{' '}
              <strong>&ldquo;Demo Sync (2 Sample Forms)&rdquo;</strong> to watch real intake records
              automatically populate the Executive Dashboard, Occupancy KPIs, and Venmo Billing
              Ledger.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {responses.map((resp) => (
              <article
                key={resp.responseId}
                className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#102E24]">{resp.respondentEmail}</span>
                  <span className="text-[10px] text-stone-500">
                    {resp.submittedAt ? new Date(resp.submittedAt).toLocaleString() : 'Submitted'}
                  </span>
                </div>
                <div className="space-y-1 pt-1 border-t border-stone-200/70">
                  {resp.answers.map((a) => (
                    <p key={a.questionId} className="text-[11px] text-slate-700">
                      <span className="font-semibold text-stone-500">
                        {a.question || a.questionId}:
                      </span>{' '}
                      {a.value || '—'}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
