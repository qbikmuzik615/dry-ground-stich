import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  FileText,
  Mail,
  RefreshCw,
  Send,
  Sparkles,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  buildResumePlainText,
  createGmailDraft,
  createGoogleDocWithText,
  listRecentGmailMessages,
  readGoogleDocPlainText,
  sendGmailMessage,
  type GmailMessagePreview,
  type GoogleDocResult,
} from '../../lib/workspaceSuiteApi';

interface ReentryDocsGmailPanelProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

const ROLE_PRESETS = [
  {
    label: 'Warehouse & Forklift',
    role: 'Warehouse Associate & Forklift Operator',
    summary:
      'Dependable, safety-focused logistics worker living in structured Nashville recovery housing. Strong attendance record, OSHA-10 awareness, RF scanner experience, and ready for immediate 1st or 2nd shift.',
    skills: 'OSHA-10 Safety, RF Inventory Scanning, Pallet Jack & Loading, Punctual Shift Coverage, Team Communication',
    experience:
      'Nashville Distribution Services — Material Handler (2023–2025)\n• Loaded/unloaded 40+ pallets daily with zero safety incidents.\n• Maintained 99.4% inventory scan accuracy during peak seasons.',
  },
  {
    label: 'Commercial Trades / HVAC',
    role: 'Apprentice Technician — Commercial Trades & Maintenance',
    summary:
      'Hands-on, coachable trades helper committed to long-term stability in Nashville. Skilled with hand/power tools, job-site prep, and preventative facility maintenance.',
    skills: 'Power Tools & Blueprints, Facility Maintenance, Job-Site Safety, Clean Appearance & Reliability, Valid TN State ID',
    experience:
      'Middle TN Facilities Crew — Maintenance Helper (2022–2024)\n• Assisted licensed HVAC and plumbing techs on commercial service calls.\n• Organized truck inventory and completed daily site clean-up ahead of schedule.',
  },
  {
    label: 'Hospitality / Line Cook',
    role: 'Line Cook & Prep Kitchen Lead',
    summary:
      'High-energy, calm-under-pressure kitchen professional bringing structure, ServSafe sanitation habits, and consistent reliability to Nashville restaurants.',
    skills: 'High-Volume Prep, Food Safety & Sanitation, Station Organization, Dish & Closing Protocols, Team Player',
    experience:
      'Downtown Nashville Kitchen — Prep & Grill Cook (2022–2024)\n• Prepped 150+ covers per shift while maintaining spotless health-inspection standards.\n• Cross-trained on grill, fry, and cold stations.',
  },
];

export const ReentryDocsGmailPanel: React.FC<ReentryDocsGmailPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { showToast, signatureName, recordWorkspaceExport } = useApp();
  const { user, googleAccessToken, apiFetch } = useAuth();

  // Resume Google Doc Builder
  const [residentName, setResidentName] = useState(user?.displayName || signatureName || 'Jordan Davis');
  const [phone, setPhone] = useState('(615) 555-0192');
  const [email, setEmail] = useState(user?.email || 'resident@drygroundrecovery.org');
  const [houseName, setHouseName] = useState('Creekside House');
  const [targetRole, setTargetRole] = useState(ROLE_PRESETS[0].role);
  const [summary, setSummary] = useState(ROLE_PRESETS[0].summary);
  const [skillsCsv, setSkillsCsv] = useState(ROLE_PRESETS[0].skills);
  const [experience, setExperience] = useState(ROLE_PRESETS[0].experience);
  const [referencesNote, setReferencesNote] = useState(
    'Dry Ground Recovery Housing — Marcus Thorne, House Manager • (615) 707-3969 (Available for residency & character verification)'
  );
  const [polishing, setPolishing] = useState(false);

  const [createdDoc, setCreatedDoc] = useState<GoogleDocResult | null>(null);
  const [docIdToRead, setDocIdToRead] = useState('');
  const [docPreview, setDocPreview] = useState<{ title: string; text: string } | null>(null);

  // Gmail Re-Entry Outreach & Inbox
  const [gmailQuery, setGmailQuery] = useState('');
  const [messages, setMessages] = useState<GmailMessagePreview[]>([]);
  const [loadingMail, setLoadingMail] = useState(false);

  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState(
    `Application for ${ROLE_PRESETS[0].role} — ${user?.displayName || signatureName || 'Jordan Davis'}`
  );
  const [mailBody, setMailBody] = useState(
    `Hello Hiring Team,\n\nI am writing to apply for the ${ROLE_PRESETS[0].role} position in the Nashville area. I am dependable, ready for immediate shift work, and supported by structured housing and accountability through Dry Ground Recovery.\n\nThank you for your time and consideration — I would welcome a brief interview at your convenience.\n\nBest regards,\n${
      user?.displayName || signatureName || 'Jordan Davis'
    }\n${phone}`
  );

  const loadInbox = async (queryOverride?: string) => {
    if (!googleAccessToken) return;
    setLoadingMail(true);
    try {
      const list = await listRecentGmailMessages(
        googleAccessToken,
        queryOverride ?? gmailQuery,
        8
      );
      setMessages(list);
    } catch (err) {
      onApiError(err);
    } finally {
      setLoadingMail(false);
    }
  };

  useEffect(() => {
    if (googleAccessToken) {
      void loadInbox();
    }
  }, [googleAccessToken]);

  const applyPreset = (preset: (typeof ROLE_PRESETS)[number]) => {
    setTargetRole(preset.role);
    setSummary(preset.summary);
    setSkillsCsv(preset.skills);
    setExperience(preset.experience);
    setMailSubject(`Application for ${preset.role} — ${residentName}`);
    showToast(`Loaded "${preset.label}" re-entry resume template`);
  };

  const handleAiPolishResume = async () => {
    setPolishing(true);
    try {
      const res = await apiFetch<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: `Rewrite this 3-sentence professional resume summary for a re-entry job seeker applying as a "${targetRole}" in Nashville. Keep it confident, concise, honest, and ready to paste into a Google Doc (return ONLY the polished paragraph, no headers):\n\n${summary}`,
          mode: 'Re-Entry Career Support',
          history: [],
        }),
      });
      if (res.reply?.trim()) {
        setSummary(res.reply.trim());
        showToast('Resume summary polished for employers');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to polish summary right now.');
    } finally {
      setPolishing(false);
    }
  };

  const handleCreateResumeDoc = () => {
    if (!residentName.trim() || !targetRole.trim()) {
      showToast('Enter your name and target role first.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create a live Google Doc.');
      return;
    }

    const content = buildResumePlainText({
      residentName: residentName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      houseName,
      targetRole: targetRole.trim(),
      summary,
      skills: skillsCsv.split(','),
      experience,
      referencesNote,
    });
    const docTitle = `Resume — ${residentName.trim()} (${targetRole.trim()})`;

    onRequireConfirm({
      title: 'Create Re-Entry Resume in Google Docs?',
      description:
        'Creates a formatted Google Doc in your Google Drive containing your resume and automatically inserts its link into the Gmail application composer.',
      targetName: docTitle,
      confirmLabel: 'Create Google Doc',
      onConfirm: async () => {
        try {
          const doc = await createGoogleDocWithText(googleAccessToken, docTitle, content);
          setCreatedDoc(doc);
          setDocIdToRead(doc.documentId);
          setMailBody((prev) =>
            prev.includes(doc.webViewLink)
              ? prev
              : `${prev.trim()}\n\nResume (Google Doc): ${doc.webViewLink}`
          );
          recordWorkspaceExport({
            provider: 'google_docs',
            fileId: doc.documentId,
            fileName: doc.title,
            webViewLink: doc.webViewLink,
            exportType: 'Re-Entry Resume Doc',
            rowCount: 1,
          });
          showToast('Resume created in Google Docs & linked in Gmail composer!');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleReadDoc = async () => {
    if (!docIdToRead.trim()) {
      showToast('Enter a Google Doc ID to preview.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to read Google Docs.');
      return;
    }
    try {
      const preview = await readGoogleDocPlainText(googleAccessToken, docIdToRead.trim());
      setDocPreview(preview);
      showToast(`Loaded "${preview.title}" from Google Docs`);
    } catch (err) {
      onApiError(err);
    }
  };

  const handleGmailAction = (mode: 'draft' | 'send') => {
    if (!mailTo.trim() || !mailTo.includes('@')) {
      showToast('Enter a valid recipient email address (e.g., hiring@employer.com).');
      return;
    }
    if (!mailSubject.trim() || !mailBody.trim()) {
      showToast('Subject and message body are required.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to access Gmail.');
      return;
    }

    onRequireConfirm({
      title: mode === 'send' ? 'Send Email via Gmail?' : 'Save Draft to Gmail?',
      description:
        mode === 'send'
          ? `Sends this email immediately from your Gmail account to ${mailTo.trim()}.`
          : `Saves this message as a draft in your Gmail Drafts folder addressed to ${mailTo.trim()}.`,
      targetName: `To: ${mailTo.trim()} • Subject: ${mailSubject.trim()}`,
      confirmLabel: mode === 'send' ? 'Send Email Now' : 'Save Gmail Draft',
      destructive: mode === 'send',
      onConfirm: async () => {
        try {
          if (mode === 'send') {
            const sent = await sendGmailMessage(googleAccessToken, {
              to: mailTo.trim(),
              subject: mailSubject.trim(),
              body: mailBody.trim(),
            });
            recordWorkspaceExport({
              provider: 'gmail',
              fileId: sent.id,
              fileName: `Sent: ${mailSubject.trim()}`,
              webViewLink: 'https://mail.google.com/mail/u/0/#sent',
              exportType: 'Gmail Sent Outreach',
              rowCount: 1,
            });
            showToast(`Email sent to ${mailTo.trim()} via Gmail!`);
          } else {
            const draft = await createGmailDraft(googleAccessToken, {
              to: mailTo.trim(),
              subject: mailSubject.trim(),
              body: mailBody.trim(),
            });
            recordWorkspaceExport({
              provider: 'gmail',
              fileId: draft.id,
              fileName: `Draft: ${mailSubject.trim()}`,
              webViewLink: 'https://mail.google.com/mail/u/0/#drafts',
              exportType: 'Gmail Re-Entry Draft',
              rowCount: 1,
            });
            showToast('Draft saved to your Gmail account!');
          }
          void loadInbox();
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Re-Entry Resume & Employment Google Docs Builder */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-blue-700" />
              <span>Re-Entry Resume Builder (Google Docs)</span>
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Build an employer-ready resume stored directly in Google Drive &amp; Docs.
            </p>
          </div>
          <button
            type="button"
            disabled={polishing}
            onClick={handleAiPolishResume}
            className="px-2.5 py-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3" />
            <span>{polishing ? 'Polishing...' : 'Polish Summary'}</span>
          </button>
        </div>

        {/* Role Presets */}
        <div className="flex flex-wrap gap-1.5">
          {ROLE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="px-2.5 py-1 rounded-lg bg-[#FAF8F4] hover:bg-stone-200 border border-stone-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            aria-label="Full name"
            value={residentName}
            onChange={(e) => setResidentName(e.target.value)}
            placeholder="Full Name"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            aria-label="Target job title"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target Role"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            aria-label="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="email"
            aria-label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
        </div>

        <textarea
          rows={3}
          aria-label="Professional summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Professional Summary"
          className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] p-2.5 text-xs text-slate-800"
        />

        <input
          type="text"
          aria-label="Skills comma separated"
          value={skillsCsv}
          onChange={(e) => setSkillsCsv(e.target.value)}
          placeholder="Skills (comma-separated)"
          className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
        />

        <textarea
          rows={3}
          aria-label="Work history"
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          placeholder="Work experience"
          className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] p-2.5 text-xs text-slate-800"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCreateResumeDoc}
            className="flex-1 py-2.5 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Create Resume in Google Docs</span>
          </button>
          {createdDoc && (
            <a
              href={createdDoc.webViewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-bold inline-flex items-center gap-1"
            >
              <span>Open Doc</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Read/Inspect Any Google Doc */}
        <div className="pt-2 border-t border-stone-100 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              aria-label="Google Doc ID to preview"
              value={docIdToRead}
              onChange={(e) => setDocIdToRead(e.target.value)}
              placeholder="Paste Google Doc ID to read text..."
              className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 text-[11px] font-mono"
            />
            <button
              type="button"
              onClick={handleReadDoc}
              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-[11px] font-bold cursor-pointer"
            >
              Read Doc
            </button>
          </div>
          {docPreview && (
            <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-2.5 max-h-[120px] overflow-y-auto">
              <p className="text-[11px] font-bold text-[#102E24] mb-1">{docPreview.title}</p>
              <pre className="text-[10px] text-slate-700 whitespace-pre-wrap font-sans">
                {docPreview.text}
              </pre>
            </div>
          )}
        </div>
      </section>

      {/* Right: Gmail Employment Outreach Composer & Live Inbox */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-rose-700" />
            <span>Gmail Re-Entry &amp; Job Outreach</span>
          </h2>
          <p className="text-[11px] text-stone-500 mt-0.5">
            Draft or send job applications, employer verifications, and house updates via Gmail.
          </p>
        </div>

        <div className="space-y-2">
          <input
            type="email"
            aria-label="Recipient email"
            value={mailTo}
            onChange={(e) => setMailTo(e.target.value)}
            placeholder="To: hiring@nashville-employer.com"
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <input
            type="text"
            aria-label="Email subject"
            value={mailSubject}
            onChange={(e) => setMailSubject(e.target.value)}
            placeholder="Subject"
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <textarea
            rows={5}
            aria-label="Email body"
            value={mailBody}
            onChange={(e) => setMailBody(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 text-xs text-slate-800 leading-relaxed"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleGmailAction('draft')}
              className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
              Save Gmail Draft
            </button>
            <button
              type="button"
              onClick={() => handleGmailAction('send')}
              className="flex-1 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send via Gmail</span>
            </button>
          </div>
        </div>

        {/* Recent Gmail Messages */}
        <div className="pt-2 border-t border-stone-100 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Recent Gmail Threads
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!googleAccessToken || loadingMail}
                onClick={() => {
                  setGmailQuery('interview OR resume OR job');
                  void loadInbox('interview OR resume OR job');
                }}
                className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[10px] font-bold text-slate-700 cursor-pointer disabled:opacity-40"
              >
                Job Filter
              </button>
              <button
                type="button"
                disabled={!googleAccessToken || loadingMail}
                onClick={() => void loadInbox()}
                className="text-[11px] font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className={`w-3 h-3 ${loadingMail ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {messages.length === 0 ? (
            <p className="text-xs text-stone-500 bg-[#FAF8F4] rounded-xl border border-stone-200 p-3">
              {googleAccessToken
                ? 'No matching Gmail messages loaded yet.'
                : 'Sign in with Google above to search job leads and recent threads in Gmail.'}
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[190px] overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2"
                >
                  <p className="text-xs font-bold text-slate-900 truncate">{m.subject}</p>
                  <p className="text-[10px] text-emerald-800 truncate">{m.from}</p>
                  <p className="text-[11px] text-stone-600 line-clamp-2 mt-0.5">{m.snippet}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
