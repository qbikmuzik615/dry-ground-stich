import React, { useState } from 'react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';

export const IntakeSignRules: React.FC = () => {
  const {
    navigate,
    openWorkspaceTab,
    rulesSigned,
    signatureName,
    rulesAgreed,
    setSignatureName,
    setRulesAgreed,
    completeRulesSigning,
    showToast,
  } = useApp();

  const [showPdfModal, setShowPdfModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [editingSignature, setEditingSignature] = useState(false);

  const handleSignAndContinue = () => {
    if (!rulesAgreed) {
      showToast('Please check the acknowledgement box to continue');
      return;
    }
    if (!signatureName.trim()) {
      showToast('Please enter your electronic signature first');
      setEditingSignature(true);
      return;
    }
    completeRulesSigning();
    navigate('resident-home', 'push');
  };

  return (
    <div className="w-full h-full bg-[#fbfdfc] text-slate-800 flex flex-col relative overflow-hidden">
      <IOSStatusBar variant="light" />

      {/* Top Navigation */}
      <header
        className="px-5 py-2.5 flex items-center justify-between border-b border-slate-100 bg-[#fbfdfc] shrink-0 z-20"
        data-purpose="screen-header"
      >
        <button
          type="button"
          aria-label="Go Back"
          onClick={() => navigate('approach-1-home', 'push_back')}
          className="w-9 h-9 rounded-full bg-slate-100/90 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
          </svg>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center gap-2">
            <DryGroundLogo className="w-8 h-8 rounded-lg" />
            <div className="text-left">
              <h1 className="text-base font-bold text-slate-900 tracking-tight leading-tight">
                Intake &amp; Move-In
              </h1>
              <p className="text-[11px] font-medium text-brand-700 uppercase tracking-wider">
                Dry Ground Recovery
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          aria-label="Help and Info"
          onClick={() => setShowHelpModal(true)}
          className="w-9 h-9 rounded-full bg-slate-100/90 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
            />
          </svg>
        </button>
      </header>

      {/* Stepper Indicator */}
      <div
        className="px-5 py-3.5 bg-white border-b border-slate-100 shrink-0"
        data-purpose="intake-stepper"
      >
        <div className="flex items-center justify-between relative">
          <div className="absolute left-3 right-3 top-3.5 h-[2px] bg-slate-200 z-0" />
          <div
            className={`absolute left-3 top-3.5 h-[2px] bg-brand-600 z-0 transition-all duration-300 ${
              rulesSigned ? 'w-3/4' : 'w-1/2'
            }`}
          />

          <div className="flex flex-col items-center z-10">
            <div className="w-7 h-7 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-sm">
              <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold text-brand-800 mt-1">Info</span>
          </div>

          <div className="flex flex-col items-center z-10">
            <div className="w-7 h-7 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-sm">
              <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-[10px] font-semibold text-brand-800 mt-1">Upload IDs</span>
          </div>

          <div className="flex flex-col items-center z-10">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shadow-sm ${
                rulesSigned
                  ? 'bg-brand-700 text-white'
                  : 'bg-brand-800 ring-4 ring-brand-100 text-white'
              }`}
            >
              {rulesSigned ? '✓' : '3'}
            </div>
            <span className="text-[10px] font-bold text-brand-900 mt-1">Rules</span>
          </div>

          <div className="flex flex-col items-center z-10">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-xs ${
                rulesSigned
                  ? 'bg-brand-800 ring-4 ring-brand-100 text-white font-bold'
                  : 'bg-white border-2 border-slate-300 text-slate-400'
              }`}
            >
              4
            </div>
            <span
              className={`text-[10px] mt-1 ${
                rulesSigned ? 'font-bold text-brand-900' : 'font-medium text-slate-400'
              }`}
            >
              Sign
            </span>
          </div>

          <div className="flex flex-col items-center z-10">
            <div className="w-7 h-7 rounded-full bg-white border-2 border-slate-300 text-slate-400 flex items-center justify-center font-semibold text-xs">
              5
            </div>
            <span className="text-[10px] font-medium text-slate-400 mt-1">Submit</span>
          </div>
        </div>
      </div>

      {/* Main Content Scrollable Area */}
      <main
        className="flex-1 overflow-y-auto px-5 py-4 space-y-4 no-scrollbar"
        data-purpose="scrollable-step-content"
      >
        {/* Hero Document Card */}
        <section
          className="bg-gradient-to-b from-brand-50/70 to-white rounded-2xl p-4 border border-brand-100 shadow-sm relative overflow-hidden"
          data-purpose="agreement-intro-card"
        >
          <div className="flex items-start space-x-3.5">
            <div className="relative shrink-0">
              <div className="w-14 h-14 rounded-2xl bg-brand-700 text-white flex items-center justify-center shadow-md shadow-brand-900/10 p-2">
                <DryGroundLogo className="w-10 h-10 rounded-lg" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center text-white shadow-sm">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </div>
            </div>

            <div className="flex-1">
              <div className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-100 text-brand-800 mb-1">
                {rulesSigned ? 'Signed & Verified' : 'Required by Administrator'}
              </div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight leading-snug">
                Sign House Rules &amp; Agreement
              </h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Review and electronically sign the handbook for our 3 Nashville homes (Creekside,
                Whitaker, Benzing). Contact: 615-707-3969.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-brand-100/80 flex items-center justify-between bg-white/90 p-2.5 rounded-xl border">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  Dry_Ground_House_Rules_2025.pdf
                </p>
                <p className="text-[10px] text-slate-500">
                  Nashville Homes (Creekside, Whitaker, Benzing) • 615-707-3969
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPdfModal(true)}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold transition-colors flex items-center space-x-1"
            >
              <span>View PDF</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-between bg-purple-50/70 border border-purple-200/80 rounded-xl px-3 py-2 gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-purple-950 truncate">
                Google Forms — Digital Intake Application
              </p>
              <p className="text-[10px] text-purple-800 truncate">
                Create shareable intake form &amp; review submissions
              </p>
            </div>
            <button
              type="button"
              onClick={() => openWorkspaceTab('intake-forms')}
              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold cursor-pointer"
            >
              Google Form
            </button>
          </div>
        </section>

        {/* Intake Progress Checklist */}
        <section
          className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm"
          data-purpose="intake-verification-checklist"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Intake Progress Checklist
            </h3>
            <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md">
              {rulesSigned ? '3 of 4 Completed' : '2 of 4 Completed'}
            </span>
          </div>
          <ul className="space-y-2.5">
            <li className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-slate-800">
                  State ID / Driver&apos;s License
                </span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Verified ✓
              </span>
            </li>

            <li className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <svg className="w-3 h-3 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-slate-800">Emergency Contacts</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Completed ✓
              </span>
            </li>

            <li className="flex items-center justify-between py-1.5 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                {rulesSigned ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3 stroke-[2.5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  </div>
                )}
                <span className="text-xs font-semibold text-slate-900">House Rules Handbook</span>
              </div>
              {rulesSigned ? (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Signed ✓
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  Signature Required
                </span>
              )}
            </li>

            <li className="flex items-center justify-between py-1.5">
              <div className="flex items-center space-x-2.5">
                <div className="w-5 h-5 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                </div>
                <span className="text-xs font-normal text-slate-500">
                  Medication &amp; Property Form
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
                Pending
              </span>
            </li>
          </ul>
        </section>

        {/* Key House Commitments */}
        <section
          className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm space-y-3"
          data-purpose="handbook-key-rules"
        >
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Key House Commitments
          </h3>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start space-x-2">
              <span className="text-brand-700 font-bold">1.</span>
              <span className="text-slate-700 leading-tight">
                Zero drug or alcohol tolerance &amp; random screens
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start space-x-2">
              <span className="text-brand-700 font-bold">2.</span>
              <span className="text-slate-700 leading-tight">
                Curfew 10:00 PM on weeknights (Sun–Thu)
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start space-x-2">
              <span className="text-brand-700 font-bold">3.</span>
              <span className="text-slate-700 leading-tight">
                Attend min. 4 recovery meetings weekly
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start space-x-2">
              <span className="text-brand-700 font-bold">4.</span>
              <span className="text-slate-700 leading-tight">
                Daily chore completion &amp; respectful community
              </span>
            </div>
          </div>
        </section>

        {/* E-Signature Area */}
        <section
          className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm space-y-3"
          data-purpose="e-signature-container"
        >
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Resident Digital Signature
            </label>
            <span className="text-[10px] text-brand-700 font-semibold flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  clipRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  fillRule="evenodd"
                />
              </svg>
              Legally Binding
            </span>
          </div>

          <div className="relative w-full h-28 bg-[#fdfefe] border-2 border-dashed border-brand-200 rounded-xl flex flex-col justify-end p-3 overflow-hidden group hover:border-brand-400 transition-colors">
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none select-none">
              <span className="text-4xl font-black text-slate-800 tracking-widest uppercase">
                Dry Ground
              </span>
            </div>

            <div className="absolute inset-0 flex items-center pl-6 pr-24">
              {editingSignature ? (
                <input
                  type="text"
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  onBlur={() => setEditingSignature(false)}
                  autoFocus
                  placeholder="Type your full name..."
                  className="w-full bg-transparent border-0 p-0 signature-font text-3xl text-brand-900 focus:ring-0 focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingSignature(true)}
                  className="text-left w-full"
                >
                  <span className="signature-font text-4xl text-brand-900 tracking-wider inline-block -rotate-2">
                    {signatureName || 'Tap to sign...'}
                  </span>
                </button>
              )}
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-slate-300 pt-1 text-[10px] text-slate-500 font-mono">
              <span>X __________________________</span>
              <span>Date: Oct 24, 2025</span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (signatureName) {
                  setSignatureName('');
                  setEditingSignature(true);
                } else {
                  setSignatureName('Jordan Davis');
                  setEditingSignature(false);
                }
              }}
              className="absolute top-2 right-2 z-20 px-2 py-1 text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-colors"
            >
              {signatureName ? 'Clear / Re-sign' : 'Use Default'}
            </button>
          </div>

          <div className="pt-1">
            <label className="flex items-start space-x-2.5 cursor-pointer select-none">
              <input
                checked={rulesAgreed}
                onChange={(e) => setRulesAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500 transition"
                type="checkbox"
              />
              <span className="text-[11px] leading-snug text-slate-600">
                I certify that I have read, understand, and agree to abide by all the rules set
                forth in the handbook. My electronic signature is legally binding.
              </span>
            </label>
          </div>
        </section>

        <div className="h-2" />
      </main>

      {/* Primary Action Sticky Footer */}
      <div
        className="p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 shrink-0 shadow-lg"
        data-purpose="sticky-bottom-action"
      >
        <button
          type="button"
          onClick={handleSignAndContinue}
          className="w-full py-3.5 px-4 bg-brand-800 hover:bg-brand-900 active:bg-brand-950 text-white rounded-xl font-bold text-sm tracking-wide shadow-md shadow-brand-900/20 flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
        >
          <span>{rulesSigned ? 'Signed — Continue to Hub' : 'Sign & Continue'}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
          </svg>
        </button>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          Next step: Medication &amp; Property inventory review
        </p>
      </div>

      {/* App Bottom Navigation Bar */}
      <nav
        className="w-full bg-white border-t border-slate-200/80 px-6 py-2 shrink-0 flex justify-between items-center z-30 select-none pb-4 sm:pb-3"
        data-purpose="mobile-tab-navigation"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-1-home', 'none');
          }}
          className="flex flex-col items-center space-y-1 text-slate-400 hover:text-slate-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
          <span className="text-[10px] font-medium">Home</span>
        </a>

        <a
          href="#intake"
          onClick={(e) => e.preventDefault()}
          className="flex flex-col items-center space-y-1 text-brand-800"
        >
          <div className="relative">
            <svg className="w-5 h-5 stroke-[2.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {!rulesSigned && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" />
            )}
          </div>
          <span className="text-[10px] font-bold">Intake</span>
        </a>

        <button
          type="button"
          aria-label="Quick Action"
          onClick={() => navigate('daily-checkin', 'slide_up')}
          className="w-10 h-10 -mt-3 rounded-full bg-brand-700 text-white flex items-center justify-center shadow-lg shadow-brand-800/30 hover:bg-brand-800 transition-transform active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M12 4v16m8-8H4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
          </svg>
        </button>

        <a
          href="#meetings"
          onClick={(e) => {
            e.preventDefault();
            navigate('meetings-finder', 'none');
          }}
          className="flex flex-col items-center space-y-1 text-slate-400 hover:text-slate-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
          <span className="text-[10px] font-medium">Meetings</span>
        </a>

        <a
          href="#more"
          onClick={(e) => {
            e.preventDefault();
            navigate('approach-2-focused', 'none');
          }}
          className="flex flex-col items-center space-y-1 text-slate-400 hover:text-slate-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M4 6h16M4 12h16M4 18h7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          </svg>
          <span className="text-[10px] font-medium">More</span>
        </a>
      </nav>

      {/* PDF Handbook Preview Modal */}
      {showPdfModal && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center p-3"
          onClick={() => setShowPdfModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3 max-h-[80%] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Dry_Ground_House_Rules_2025.pdf
                </h3>
                <p className="text-[11px] text-slate-500">
                  Creekside • Whitaker • Benzing Houses (Nashville, TN)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto space-y-2.5 text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p className="font-bold text-brand-900">Section 1: Abstinence &amp; Testing</p>
              <p>
                Residents maintain 100% abstinence from alcohol, non-prescribed substances, and
                mood-altering compounds. Random breathalyzer and UA screenings are conducted weekly.
              </p>
              <p className="font-bold text-brand-900">Section 2: Curfew &amp; House Order</p>
              <p>
                Weeknight curfew (Sun–Thu) is 10:00 PM. Weekend curfew (Fri–Sat) is 11:30 PM after
                Phase 1 completion. Daily chores must be signed off before 9:00 PM.
              </p>
              <p className="font-bold text-brand-900">Section 3: Meetings &amp; Employment</p>
              <p>
                Minimum of 4 verified 12-Step meetings per week, active sponsorship, and weekly
                vocational or educational progress reviewed with your House Manager.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPdfModal(false)}
              className="w-full py-2.5 rounded-xl bg-brand-800 text-white text-xs font-bold"
            >
              Close Handbook Preview
            </button>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelpModal && (
        <div
          className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={() => setShowHelpModal(false)}
        >
          <div
            className="w-full bg-white rounded-3xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900">Intake Support Desk</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Need help uploading your State ID or reviewing move-in policies? Reach Creekside
              House Manager Marcus D. or call the Nashville admissions line at (615) 707-3969.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowHelpModal(false);
                  navigate('messaging', 'push');
                }}
                className="flex-1 py-2.5 rounded-xl bg-brand-800 text-white text-xs font-bold"
              >
                Message Marcus
              </button>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
