import React, { useState } from 'react';
import { ExternalLink, Lock, Send, ShieldAlert } from 'lucide-react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import type { ResidentRequestItem } from '../types';

const CATEGORY_OPTIONS: Array<{ id: ResidentRequestItem['category']; label: string }> = [
  { id: 'pass', label: 'Overnight Pass' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'ride', label: 'Ride Assist' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'grievance', label: 'Confidential Grievance' },
];

export const RequestsFeedback: React.FC = () => {
  const { navigate, residentRequests, submitRequest, showToast } = useApp();

  const [house, setHouse] = useState<'Creekside' | 'Whitaker' | 'Benzing'>('Creekside');
  const [category, setCategory] = useState<ResidentRequestItem['category']>('pass');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [confidential, setConfidential] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !details.trim()) {
      showToast('Please enter both a subject and details before submitting.');
      return;
    }
    submitRequest({
      house,
      category,
      subject,
      details,
      confidential: category === 'grievance' ? true : confidential,
    });
    setSubject('');
    setDetails('');
    setConfidential(false);
  };

  const statusBadge = (status: ResidentRequestItem['status']) => {
    if (status === 'resolved') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (status === 'in_review') return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="w-full h-full bg-[#F7F5EE] text-slate-900 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="parchment" />

      <header className="px-4 pt-1 pb-3 border-b border-stone-200/80 bg-[#F7F5EE]/95 shrink-0 flex items-center justify-between">
        <button
          type="button"
          aria-label="Go Back"
          onClick={() => navigate('approach-2-focused', 'push_back')}
          className="w-9 h-9 rounded-full bg-white border border-stone-200 flex items-center justify-center text-[#1B332B] shadow-sm"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5">
            <DryGroundLogo className="w-6 h-6 rounded-md" />
            <h1 className="font-newsreader text-lg font-semibold text-[#1B332B]">
              Requests &amp; Grievances
            </h1>
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#3D6857]">
            Direct to House Leadership
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('admin-dashboard', 'push')}
          className="px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-[10px] font-bold text-[#1B332B]"
        >
          Admin View
        </button>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4 pb-10">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-4 border border-stone-200/90 shadow-sm space-y-3"
        >
          <div>
            <h2 className="font-newsreader text-base font-semibold text-[#1B332B]">
              Submit a Request or Concern
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Zero retaliation policy. Grievances route directly to Dry Ground management.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(['Creekside', 'Whitaker', 'Benzing'] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHouse(h)}
                className={`py-2 rounded-xl text-xs font-bold border transition ${
                  house === h
                    ? 'bg-[#244238] text-white border-[#244238]'
                    : 'bg-stone-50 text-stone-700 border-stone-200'
                }`}
              >
                {h}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setCategory(opt.id);
                  if (opt.id === 'grievance') setConfidential(true);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                  category === opt.id
                    ? opt.id === 'grievance'
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-stone-50 text-stone-700 border-stone-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief subject (e.g., Sunday family pass or repair needed)"
            className="w-full rounded-xl border border-stone-200 bg-[#FCFBF8] px-3.5 py-2.5 text-xs text-slate-900 placeholder-stone-400 focus:outline-none focus:border-[#244238]"
          />

          <textarea
            rows={4}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share dates, times, or details so your House Manager can respond promptly..."
            className="w-full rounded-xl border border-stone-200 bg-[#FCFBF8] px-3.5 py-2.5 text-xs text-slate-900 placeholder-stone-400 focus:outline-none focus:border-[#244238] resize-none"
          />

          <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={category === 'grievance' ? true : confidential}
              disabled={category === 'grievance'}
              onChange={(e) => setConfidential(e.target.checked)}
              className="rounded border-stone-300 text-[#244238]"
            />
            <Lock className="w-3.5 h-3.5 text-[#3D6857]" />
            <span>Mark as confidential (house leadership review only)</span>
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#244238] hover:bg-[#1B332B] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit to Dry Ground Leadership</span>
          </button>
        </form>

        {/* Independent TN-ARR Escalation Banner */}
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-amber-950">
              Independent TN-ARR Resident Grievance Rights
            </h3>
            <p className="text-[11px] text-amber-900/90 leading-snug">
              Dry Ground Recovery honors Tennessee Alliance of Recovery Residences (TN-ARR) ethics.
              If you ever need independent external review, you may file directly with TN-ARR.
            </p>
            <a
              href="https://www.tnarr.org/file-a-grievance"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 underline"
            >
              <span>Open TN-ARR External Grievance Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        {/* Resident's Recent Submissions */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-600 px-1">
            Recent Submissions ({residentRequests.length})
          </h2>
          {residentRequests.map((req) => (
            <article
              key={req.id}
              className="bg-white rounded-2xl p-3.5 border border-stone-200/90 shadow-sm space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#3D6857]">
                  {req.house} • {req.category}
                  {req.confidential ? ' • Confidential' : ''}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${statusBadge(
                    req.status
                  )}`}
                >
                  {req.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="text-xs font-bold text-[#1B332B]">{req.subject}</h3>
              <p className="text-[11px] text-stone-600 leading-snug">{req.details}</p>
              <p className="text-[10px] text-stone-400">{req.createdAt}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
};
