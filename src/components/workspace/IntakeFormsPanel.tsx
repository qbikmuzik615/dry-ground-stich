import React, { useState } from 'react';
import {
  ClipboardList,
  Copy,
  ExternalLink,
  FilePlus2,
  RefreshCw,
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

export const IntakeFormsPanel: React.FC<IntakeFormsPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { showToast, recordWorkspaceExport } = useApp();
  const { googleAccessToken } = useAuth();

  const [formTitle, setFormTitle] = useState(
    'Dry Ground Recovery — Resident Intake & Move-In Application'
  );
  const [formIdInput, setFormIdInput] = useState('');
  const [activeForm, setActiveForm] = useState<GoogleFormSummary | null>(null);
  const [responses, setResponses] = useState<ParsedFormResponse[]>([]);
  const [loadingResponses, setLoadingResponses] = useState(false);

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
      showToast('Sign in with Google first to inspect Google Form responses.');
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
            Generate a live, shareable Google Form for prospective residents applying to Creekside,
            Whitaker, or Benzing houses.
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
            Included Intake Questions (6)
          </p>
          <ol className="list-decimal pl-4 text-[11px] text-slate-700 space-y-1">
            <li>Applicant Full Legal Name</li>
            <li>Preferred House (Creekside, Whitaker, Benzing)</li>
            <li>Clean / Sobriety Date &amp; Fellowship (NA / AA / CA)</li>
            <li>Emergency Contact (Name, Relationship &amp; Phone)</li>
            <li>Employment, Re-Entry &amp; Transportation Needs</li>
            <li>Dry Ground House Rules Acknowledgement</li>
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

      {/* Right: Live Intake Form Responses Reader */}
      <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4 text-emerald-700" />
            <span>Live Applicant Submissions (Google Forms API)</span>
          </h2>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Paste any existing Google Form ID or inspect responses submitted to your newly created
            Dry Ground Intake Form.
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Google Form ID"
            value={formIdInput}
            onChange={(e) => setFormIdInput(e.target.value)}
            placeholder="Paste Google Form ID..."
            className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900 font-mono"
          />
          <button
            type="button"
            disabled={loadingResponses}
            onClick={() => handleLoadFormResponses()}
            className="px-3.5 py-2 rounded-xl bg-[#102E24] hover:bg-[#1B4637] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingResponses ? 'animate-spin' : ''}`} />
            <span>Load Responses</span>
          </button>
        </div>

        {responses.length === 0 ? (
          <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-4 text-xs text-stone-500 space-y-1">
            <p className="font-semibold text-slate-700">No form responses loaded yet.</p>
            <p>
              Create your Intake Form on the left, submit a test entry using &ldquo;Open Applicant
              Form&rdquo;, and click &ldquo;Load Responses&rdquo; to review applicant details here.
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
                      <span className="font-semibold text-stone-500">{a.questionId}:</span>{' '}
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
