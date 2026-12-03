import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Send,
  User,
  X,
} from 'lucide-react';
import {
  WorkspaceConfirmModal,
  type WorkspaceConfirmRequest,
} from '../components/WorkspaceConfirmModal';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { sendGmailMessage } from '../lib/workspaceSuiteApi';
import { ManagedResidentRecord, PaymentTransaction } from '../types';
import {
  buildFinancialCsv,
  buildPaymentNotificationCopy,
  buildSmsPaymentUri,
  buildVenmoPaymentUrl,
  computeFinancialReportSummary,
} from '../utils/operationsLogic';

const DRY_GROUND_VENMO = '@DryGroundRecovery';

export const ReportsFinanceScreen: React.FC = () => {
  const {
    activeRole,
    residents,
    transactions,
    curfewLogs,
    uaScreens,
    recordPayment,
    sendPaymentNotification,
    openWorkspaceTab,
    showToast,
  } = useApp();
  const { googleAccessToken } = useAuth();

  const [houseFilter, setHouseFilter] = useState<'All' | 'Creekside' | 'Whitaker' | 'Benzing'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Drill-down drawer state
  const [selectedResidentId, setSelectedResidentId] = useState<string | null>(null);

  // Record Payment Modal
  const [paymentModal, setPaymentModal] = useState<{
    resident: ManagedResidentRecord;
    tx?: PaymentTransaction;
  } | null>(null);
  const [payAmount, setPayAmount] = useState('175');
  const [payMethod, setPayMethod] = useState<PaymentTransaction['method']>('Venmo');
  const [payRef, setPayRef] = useState('');
  const [payPeriod, setPayPeriod] = useState('Week of Nov 30 – Dec 6');
  const [autoReceipt, setAutoReceipt] = useState(true);

  // Notification Dispatch Modal (In-App, SMS, Gmail)
  const [notifyModal, setNotifyModal] = useState<{
    resident: ManagedResidentRecord;
    tx?: PaymentTransaction;
    type: 'receipt' | 'reminder';
  } | null>(null);
  const [confirmReq, setConfirmReq] = useState<WorkspaceConfirmRequest | null>(null);
  const [busyGmail, setBusyGmail] = useState(false);

  // Resident self-confirmation form state
  const [resPayAmount, setResPayAmount] = useState('175');
  const [resPayMethod, setResPayMethod] = useState<PaymentTransaction['method']>('Venmo');
  const [resPayRef, setResPayRef] = useState('');

  const summary = useMemo(
    () => computeFinancialReportSummary(residents, transactions),
    [residents, transactions]
  );

  const selectedResident = useMemo(
    () => residents.find((r) => r.id === selectedResidentId) ?? null,
    [residents, selectedResidentId]
  );

  // ============================================================================
  // RESIDENT VIEW: Personal Rent, Venmo Deep-Link & Receipt History
  // ============================================================================
  if (activeRole === 'resident') {
    const me = residents.find((r) => r.id === 'res-jordan') ?? residents[0];
    const myTx = transactions.filter((t) => t.residentId === me?.id);
    const amountDue = me ? me.balanceDue : 175;
    const venmoPayHref = buildVenmoPaymentUrl({
      handle: DRY_GROUND_VENMO,
      txn: 'pay',
      amount: amountDue > 0 ? amountDue : me?.weeklyRate || 175,
      note: `Dry Ground Rent - ${me?.name || 'Jordan Davis'} (${me?.house || 'Creekside'})`,
    });

    const handleResidentConfirmPayment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!me) return;
      const numeric = Math.max(1, Number(resPayAmount) || me.weeklyRate);
      const pendingTx = myTx.find((t) => t.status !== 'paid');
      recordPayment({
        residentId: me.id,
        transactionId: pendingTx?.id,
        amount: numeric,
        method: resPayMethod,
        referenceCode: resPayRef.trim() || `VNM-${String(Date.now()).slice(-5)}`,
        periodLabel: pendingTx?.periodLabel || 'Weekly Housing Rent',
        sendInAppReceipt: true,
      });
      setResPayRef('');
    };

    return (
      <div
        className="w-full h-full overflow-y-auto p-5 sm:p-6 space-y-6"
        style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--dg-text-muted)' }}>
                {me?.house} House • {me?.bedNumber}
              </p>
              <h1 className="font-newsreader text-2xl sm:text-3xl font-semibold">
                My Rent &amp; Venmo Payments
              </h1>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs font-bold ${
                amountDue === 0
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {amountDue === 0 ? 'Account Current' : `$${amountDue.toFixed(2)} Balance Due`}
            </span>
          </div>

          {/* Balance & Venmo Quick Pay Card */}
          <div className="rounded-[26px] dg-card p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--dg-text-muted)' }}>
                Current Balance Due
              </p>
              <p className="font-newsreader text-4xl font-semibold tabular-nums">
                ${amountDue.toFixed(2)}
              </p>
              <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                Weekly rate: <strong className="tabular-nums">${me?.weeklyRate ?? 175}/week</strong> • Last payment:{' '}
                <strong>{me?.lastPaymentDate}</strong> ({me?.lastPaymentMethod})
              </p>
              <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                Official Dry Ground Venmo: <strong>{DRY_GROUND_VENMO}</strong>
              </p>
            </div>

            <div className="md:col-span-5 flex flex-col gap-2.5">
              <a
                href={venmoPayHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#008CFF] hover:bg-[#0074D4] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay ${amountDue > 0 ? amountDue : me?.weeklyRate ?? 175} via Venmo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-[11px] text-center" style={{ color: 'var(--dg-text-muted)' }}>
                Opens Venmo pre-filled with {DRY_GROUND_VENMO} and your house note.
              </p>
            </div>
          </div>

          {/* Submit Payment Confirmation */}
          <form
            onSubmit={handleResidentConfirmPayment}
            className="rounded-2xl border p-5 space-y-4"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div>
              <h2 className="text-sm font-bold">Log Payment Confirmation for Instant Receipt</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                After paying in Venmo, Cash App, or Zelle, enter your confirmation ID below to
                update your balance and notify your House Manager.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--dg-text-muted)' }}>
                  Amount ($)
                </label>
                <input
                  type="number"
                  min="1"
                  value={resPayAmount}
                  onChange={(e) => setResPayAmount(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-sm tabular-nums"
                  style={{
                    backgroundColor: 'var(--dg-surface-muted)',
                    borderColor: 'var(--dg-border)',
                    color: 'var(--dg-text)',
                  }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--dg-text-muted)' }}>
                  Payment App
                </label>
                <select
                  value={resPayMethod}
                  onChange={(e) => setResPayMethod(e.target.value as PaymentTransaction['method'])}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--dg-surface-muted)',
                    borderColor: 'var(--dg-border)',
                    color: 'var(--dg-text)',
                  }}
                >
                  <option value="Venmo">Venmo</option>
                  <option value="Cash App">Cash App</option>
                  <option value="Zelle">Zelle</option>
                  <option value="Check">Check / Money Order</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--dg-text-muted)' }}>
                  Venmo / Confirmation Ref
                </label>
                <input
                  type="text"
                  value={resPayRef}
                  onChange={(e) => setResPayRef(e.target.value)}
                  placeholder="e.g. VNM-94218"
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: 'var(--dg-surface-muted)',
                    borderColor: 'var(--dg-border)',
                    color: 'var(--dg-text)',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Payment &amp; Generate Receipt</span>
            </button>
          </form>

          {/* Personal Receipt History */}
          <div className="rounded-[26px] dg-card p-5 space-y-3">
            <h2 className="text-sm font-bold">My Payment &amp; Receipt History</h2>

            {/* Mobile/Tablet Touch List */}
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--dg-border)' }}>
              {myTx.map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{tx.periodLabel}</p>
                    <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--dg-text-muted)' }}>
                      {tx.recordedAt} · {tx.method} · {tx.referenceCode}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums">${tx.amount.toFixed(2)}</p>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        tx.status === 'paid'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : tx.status === 'overdue'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}>
                    <th className="py-2 pr-3 font-semibold">Period</th>
                    <th className="py-2 pr-3 font-semibold">Date</th>
                    <th className="py-2 pr-3 font-semibold">Method &amp; Ref</th>
                    <th className="py-2 pr-3 font-semibold">Amount</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dg-border)]">
                  {myTx.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 pr-3 font-semibold">{tx.periodLabel}</td>
                      <td className="py-2.5 pr-3" style={{ color: 'var(--dg-text-muted)' }}>{tx.recordedAt}</td>
                      <td className="py-2.5 pr-3 font-mono text-[11px]">
                        {tx.method} · {tx.referenceCode}
                      </td>
                      <td className="py-2.5 pr-3 font-bold tabular-nums">${tx.amount.toFixed(2)}</td>
                      <td className="py-2.5">
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            tx.status === 'paid'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : tx.status === 'overdue'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ADMIN & HOUSE MANAGER VIEW: Comprehensive Reporting, Venmo & Notifications
  // ============================================================================
  const filteredTransactions = transactions.filter((t) => {
    const matchHouse = houseFilter === 'All' || t.house === houseFilter;
    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      t.residentName.toLowerCase().includes(q) ||
      t.referenceCode.toLowerCase().includes(q) ||
      t.house.toLowerCase().includes(q) ||
      t.method.toLowerCase().includes(q);
    return matchHouse && matchStatus && matchSearch;
  });

  const filteredResidents = residents.filter((r) => {
    const matchHouse = houseFilter === 'All' || r.house === houseFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.house.toLowerCase().includes(q) ||
      r.venmoHandle.toLowerCase().includes(q);
    return matchHouse && matchSearch;
  });

  const handleDownloadCsv = () => {
    const csv = buildFinancialCsv(residents, transactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dry-ground-financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded comprehensive financial & roster CSV report');
  };

  const openRecordModal = (resident: ManagedResidentRecord, tx?: PaymentTransaction) => {
    setPaymentModal({ resident, tx });
    setPayAmount(String(tx?.amount || resident.balanceDue || resident.weeklyRate));
    setPayMethod(tx?.method || 'Venmo');
    setPayRef('');
    setPayPeriod(tx?.periodLabel || 'Week of Nov 30 – Dec 6');
    setAutoReceipt(true);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal) return;
    recordPayment({
      residentId: paymentModal.resident.id,
      transactionId: paymentModal.tx?.id,
      amount: Math.max(1, Number(payAmount) || 175),
      method: payMethod,
      referenceCode: payRef.trim() || `VNM-${String(Date.now()).slice(-5)}`,
      periodLabel: payPeriod,
      sendInAppReceipt: autoReceipt,
    });
    setPaymentModal(null);
  };

  const notifyCopy = notifyModal
    ? buildPaymentNotificationCopy({
        type: notifyModal.type,
        residentName: notifyModal.resident.name,
        house: notifyModal.resident.house,
        amount: notifyModal.tx?.amount || notifyModal.resident.balanceDue || notifyModal.resident.weeklyRate,
        periodLabel: notifyModal.tx?.periodLabel || 'Weekly Bed Rent',
        referenceCode: notifyModal.tx?.referenceCode,
        venmoHandle: notifyModal.resident.venmoHandle,
      })
    : null;

  const handleDispatchGmail = () => {
    if (!notifyModal || !notifyCopy) return;
    if (!googleAccessToken) {
      showToast('Sign in with Google first to send receipts or reminders via Gmail.');
      return;
    }
    const target = notifyModal;
    const copy = notifyCopy;
    setConfirmReq({
      title:
        target.type === 'receipt'
          ? `Send Payment Receipt via Gmail to ${target.resident.name}?`
          : `Send Balance Reminder via Gmail to ${target.resident.name}?`,
      description: `Sends an official Dry Ground Recovery email to ${target.resident.email} from your connected Gmail account.`,
      targetName: `${target.resident.email} — ${copy.subject}`,
      confirmLabel: 'Send Gmail',
      onConfirm: async () => {
        setBusyGmail(true);
        try {
          await sendGmailMessage(googleAccessToken, {
            to: target.resident.email,
            subject: copy.subject,
            body: copy.emailBody,
          });
          sendPaymentNotification({
            residentId: target.resident.id,
            transactionId: target.tx?.id,
            channel: 'gmail',
            type: target.type,
            title: copy.pushTitle,
            body: `Email sent to ${target.resident.email}: ${copy.subject}`,
          });
          setNotifyModal(null);
        } catch (err) {
          showToast(err instanceof Error ? err.message : 'Gmail dispatch failed');
        } finally {
          setBusyGmail(false);
        }
      },
    });
  };

  const residentTxHistory = selectedResident
    ? transactions.filter((t) => t.residentId === selectedResident.id)
    : [];
  const residentCurfew = selectedResident
    ? curfewLogs.filter((c) =>
        c.residentName.toLowerCase().includes(selectedResident.name.split(' ')[1]?.toLowerCase() || '')
      )
    : [];
  const residentUa = selectedResident
    ? uaScreens.filter((u) =>
        u.residentName.toLowerCase().includes(selectedResident.name.split(' ')[1]?.toLowerCase() || '')
      )
    : [];

  return (
    <div
      className="w-full h-full overflow-y-auto p-5 sm:p-6 space-y-6 relative"
      style={{ backgroundColor: 'var(--dg-canvas)', color: 'var(--dg-text)' }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--dg-text-muted)' }}>
              {activeRole === 'admin' ? 'Executive Finance & Reporting' : 'House Manager Billing & Reports'}
            </p>
            <h1 className="font-newsreader text-2xl sm:text-3xl font-semibold">
              Financials, Venmo Rent Ledger &amp; Drill-Down Reports
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openWorkspaceTab('intake-forms')}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <Plus className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Sync Google Forms Intake</span>
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceTab('sheets-drive')}
              className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Export to Sheets</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        {/* At-a-Glance Executive KPIs — Balanced 2-over-3 on Tablet, 5-across on Desktop */}
        <section className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="rounded-[24px] dg-card p-4 sm:p-5 md:col-span-3 lg:col-span-1">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Collected (Venmo / Other)
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1 text-emerald-700 dark:text-emerald-400">
              ${summary.totalCollected.toLocaleString()}
            </p>
            <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-emerald-400"
                style={{ width: `${summary.collectionRatePct}%` }}
              />
            </div>
            <p className="text-[11px] mt-1.5 tabular-nums" style={{ color: 'var(--dg-text-muted)' }}>
              {summary.collectionRatePct}% collection rate
            </p>
          </div>

          <div className="rounded-[24px] dg-card p-4 sm:p-5 md:col-span-3 lg:col-span-1">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Outstanding Balance
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1 text-amber-700 dark:text-amber-400">
              ${summary.totalOutstanding.toLocaleString()}
            </p>
            <p className="text-[11px] mt-2" style={{ color: 'var(--dg-text-muted)' }}>
              {summary.overdueCount} resident(s) with balance
            </p>
          </div>

          <div className="rounded-[24px] dg-card p-4 sm:p-5 md:col-span-2 lg:col-span-1">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Bed Occupancy
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1">
              {summary.totalResidents}/{summary.totalCapacity}
            </p>
            <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${summary.occupancyPct}%`, backgroundColor: 'var(--dg-ring-fill)' }}
              />
            </div>
            <p className="text-[11px] mt-1.5 tabular-nums" style={{ color: 'var(--dg-text-muted)' }}>
              {summary.occupancyPct}% across 3 homes
            </p>
          </div>

          <div className="rounded-[24px] dg-card p-4 sm:p-5 md:col-span-2 lg:col-span-1">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Google Forms Intakes
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1 text-purple-700 dark:text-purple-400">
              {summary.googleFormsCount}
            </p>
            <p className="text-[11px] mt-2" style={{ color: 'var(--dg-text-muted)' }}>
              Auto-populated into billing
            </p>
          </div>

          <div className="rounded-[24px] dg-card p-4 sm:p-5 col-span-2 md:col-span-2 lg:col-span-1">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--dg-text-muted)' }}>
              Pending Intakes
            </p>
            <p className="font-newsreader text-2xl sm:text-3xl font-semibold tabular-nums mt-1">
              {summary.pendingIntakes}
            </p>
            <p className="text-[11px] mt-2" style={{ color: 'var(--dg-text-muted)' }}>
              Awaiting rules or move-in
            </p>
          </div>
        </section>

        {/* House-by-House Drill-Down Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {summary.byHouse.map((hb) => {
            const active = houseFilter === hb.house;
            const occPct = Math.min(100, Math.round((hb.occupied / Math.max(1, hb.capacity)) * 100));
            return (
              <button
                key={hb.house}
                type="button"
                onClick={() => setHouseFilter(active ? 'All' : hb.house)}
                className="text-left rounded-[24px] p-4 sm:p-5 border-2 transition dg-tactile cursor-pointer"
                style={{
                  backgroundColor: 'var(--dg-surface)',
                  borderColor: active ? 'var(--dg-accent)' : 'var(--dg-border)',
                  boxShadow: active ? 'var(--dg-shadow-elevated)' : 'var(--dg-shadow-card)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold inline-flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{hb.house} House</span>
                  </span>
                  <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--dg-text-muted)' }}>
                    {hb.occupied}/{hb.capacity} beds
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${occPct}%`, backgroundColor: 'var(--dg-ring-fill)' }}
                  />
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                    <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                      Collected
                    </p>
                    <p className="font-bold text-sm tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
                      ${hb.collected.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl p-2.5" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                    <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                      Outstanding
                    </p>
                    <p className="font-bold text-sm tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
                      ${hb.outstanding.toLocaleString()}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                  {hb.compliantResidents}/{hb.occupied} compliant · {hb.pendingIntakes} pending ·{' '}
                  <span className="font-semibold underline">
                    {active ? 'Filtered (tap to clear)' : 'Tap to drill down'}
                  </span>
                </p>
              </button>
            );
          })}
        </section>

        {/* Resident Balance & Venmo Quick Dispatch */}
        <section className="rounded-[26px] dg-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">
                Resident Accounts &amp; Venmo Ledger ({filteredResidents.length})
              </h2>
              <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                Tap any resident for their 360° profile, record Venmo payments, or dispatch
                instant receipts &amp; past-due alerts via Push, SMS, or Gmail.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div
                className="flex items-center gap-1.5 rounded-xl border px-3 py-2 flex-1 sm:flex-none sm:w-56"
                style={{ backgroundColor: 'var(--dg-surface-muted)', borderColor: 'var(--dg-border)' }}
              >
                <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search resident, Venmo, ref..."
                  className="bg-transparent text-xs focus:outline-none w-full"
                />
              </div>

              <select
                aria-label="Filter transactions by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'paid' | 'pending' | 'overdue')
                }
                className="rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                  color: 'var(--dg-text)',
                }}
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
          </div>

          {/* MOBILE & TABLET TOUCH CARDS (< lg) — Zero horizontal table scroll */}
          <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredResidents.map((res) => {
              const latestTx = transactions.find((t) => t.residentId === res.id);
              const venmoChargeHref = buildVenmoPaymentUrl({
                handle: res.venmoHandle,
                txn: 'charge',
                amount: res.balanceDue > 0 ? res.balanceDue : res.weeklyRate,
                note: `Dry Ground Housing Rent (${res.house}) - ${res.name}`,
              });
              return (
                <div
                  key={res.id}
                  className="rounded-2xl border p-4 space-y-3"
                  style={{ backgroundColor: 'var(--dg-surface-muted)', borderColor: 'var(--dg-border)' }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedResidentId(res.id)}
                    className="w-full text-left flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-10 h-10 rounded-full text-xs font-bold inline-flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--dg-accent-soft)',
                          color: 'var(--dg-text)',
                        }}
                      >
                        {res.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{res.name}</p>
                        <p className="text-[11px] truncate" style={{ color: 'var(--dg-text-muted)' }}>
                          {res.house} · {res.bedNumber} · {res.venmoHandle}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`font-newsreader text-lg font-semibold tabular-nums leading-tight ${
                          res.balanceDue > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        ${res.balanceDue.toFixed(2)}
                      </p>
                      <p className="text-[10px]" style={{ color: 'var(--dg-text-muted)' }}>
                        {res.source === 'google_forms' ? 'Google Forms' : 'In-App'}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => openRecordModal(res, latestTx?.status !== 'paid' ? latestTx : undefined)}
                      className="flex-1 min-h-[40px] px-2.5 py-2 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap dg-tactile cursor-pointer"
                      style={{
                        backgroundColor: 'var(--dg-accent)',
                        color: 'var(--dg-accent-fg)',
                      }}
                    >
                      <DollarSign className="w-3.5 h-3.5 shrink-0" />
                      <span>Record Pay</span>
                    </button>

                    {res.balanceDue > 0 && (
                      <a
                        href={venmoChargeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[40px] px-2.5 py-2 rounded-xl bg-[#008CFF] hover:bg-[#0074D4] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
                      >
                        <span>Venmo</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setNotifyModal({
                          resident: res,
                          tx: latestTx,
                          type: res.balanceDue > 0 ? 'reminder' : 'receipt',
                        })
                      }
                      className="min-h-[40px] px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 dg-tactile cursor-pointer"
                      style={{
                        backgroundColor: 'var(--dg-surface)',
                        borderColor: 'var(--dg-border)',
                      }}
                    >
                      <Bell className="w-3.5 h-3.5 shrink-0" />
                      <span>{res.balanceDue > 0 ? 'Remind' : 'Receipt'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* DESKTOP HIGH-DENSITY LEDGER TABLE (lg+) */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}>
                  <th className="py-2 pr-3 font-semibold">Resident</th>
                  <th className="py-2 pr-3 font-semibold">House &amp; Source</th>
                  <th className="py-2 pr-3 font-semibold">Venmo Handle</th>
                  <th className="py-2 pr-3 font-semibold">Balance Due</th>
                  <th className="py-2 pr-3 font-semibold">Last Payment</th>
                  <th className="py-2 font-semibold text-right">Venmo &amp; Notify Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dg-border)]">
                {filteredResidents.map((res) => {
                  const latestTx = transactions.find((t) => t.residentId === res.id);
                  const venmoChargeHref = buildVenmoPaymentUrl({
                    handle: res.venmoHandle,
                    txn: 'charge',
                    amount: res.balanceDue > 0 ? res.balanceDue : res.weeklyRate,
                    note: `Dry Ground Housing Rent (${res.house}) - ${res.name}`,
                  });
                  return (
                    <tr key={res.id} className="hover:opacity-95">
                      <td className="py-3 pr-3">
                        <button
                          type="button"
                          onClick={() => setSelectedResidentId(res.id)}
                          className="text-left font-bold hover:underline inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span
                            className="w-7 h-7 rounded-full text-[10px] font-bold inline-flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: 'var(--dg-accent-soft)',
                              color: 'var(--dg-text)',
                            }}
                          >
                            {res.initials}
                          </span>
                          <span>
                            <span className="block">{res.name}</span>
                            <span className="text-[10px] font-normal" style={{ color: 'var(--dg-text-muted)' }}>
                              {res.bedNumber}
                            </span>
                          </span>
                        </button>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="font-semibold block">{res.house}</span>
                        <span className="text-[10px]" style={{ color: 'var(--dg-text-muted)' }}>
                          {res.source === 'google_forms' ? 'Google Forms Intake' : 'In-App Roster'}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px]">{res.venmoHandle}</td>
                      <td className="py-3 pr-3 font-bold tabular-nums">
                        <span
                          className={
                            res.balanceDue > 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }
                        >
                          ${res.balanceDue.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 pr-3" style={{ color: 'var(--dg-text-muted)' }}>
                        {res.lastPaymentDate} ({res.lastPaymentMethod})
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openRecordModal(res, latestTx?.status !== 'paid' ? latestTx : undefined)}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--dg-accent)',
                              color: 'var(--dg-accent-fg)',
                            }}
                          >
                            <DollarSign className="w-3 h-3" />
                            <span>Record Pay</span>
                          </button>

                          {res.balanceDue > 0 && (
                            <a
                              href={venmoChargeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg bg-[#008CFF] hover:bg-[#0074D4] text-white text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <span>Venmo Req</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setNotifyModal({
                                resident: res,
                                tx: latestTx,
                                type: res.balanceDue > 0 ? 'reminder' : 'receipt',
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--dg-surface-muted)',
                              borderColor: 'var(--dg-border)',
                            }}
                          >
                            <Bell className="w-3 h-3" />
                            <span>{res.balanceDue > 0 ? 'Remind' : 'Receipt'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Transaction Audit Ledger */}
        <section className="rounded-[26px] dg-card p-4 sm:p-5 space-y-3">
          <h2 className="text-base font-bold">
            Payment Transactions &amp; Notification Log ({filteredTransactions.length})
          </h2>

          {/* Mobile & Tablet Clean Transaction Feed */}
          <div className="md:hidden divide-y" style={{ borderColor: 'var(--dg-border)' }}>
            {filteredTransactions.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">
                    {tx.residentName}{' '}
                    <span className="font-normal" style={{ color: 'var(--dg-text-muted)' }}>
                      · {tx.house}
                    </span>
                  </p>
                  <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--dg-text-muted)' }}>
                    {tx.recordedAt} · {tx.method} · {tx.referenceCode}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold tabular-nums">${tx.amount.toFixed(2)}</p>
                  <p
                    className={`text-[10px] font-bold uppercase ${
                      tx.status === 'paid'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.status === 'overdue'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {tx.status}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet Landscape & Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--dg-border)', color: 'var(--dg-text-muted)' }}>
                  <th className="py-2 pr-3 font-semibold">Date</th>
                  <th className="py-2 pr-3 font-semibold">Resident</th>
                  <th className="py-2 pr-3 font-semibold">Period</th>
                  <th className="py-2 pr-3 font-semibold">Method &amp; Ref</th>
                  <th className="py-2 pr-3 font-semibold">Amount</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Notified Via</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dg-border)]">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 pr-3 tabular-nums" style={{ color: 'var(--dg-text-muted)' }}>
                      {tx.recordedAt}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">
                      {tx.residentName}{' '}
                      <span className="font-normal" style={{ color: 'var(--dg-text-muted)' }}>
                        ({tx.house})
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">{tx.periodLabel}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">
                      {tx.method} · {tx.referenceCode}
                    </td>
                    <td className="py-2.5 pr-3 font-bold tabular-nums">${tx.amount.toFixed(2)}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          tx.status === 'paid'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : tx.status === 'overdue'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                      {tx.receiptSentVia.length > 0
                        ? tx.receiptSentVia.map((c) => c.toUpperCase()).join(', ')
                        : 'Not sent'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Resident 360 Drill-Down Drawer */}
      {selectedResident && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setSelectedResidentId(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full overflow-y-auto p-6 border-l space-y-5 shadow-2xl"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--dg-border)' }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
                >
                  {selectedResident.initials}
                </div>
                <div>
                  <h2 className="font-newsreader text-xl font-semibold">{selectedResident.name}</h2>
                  <p className="text-xs" style={{ color: 'var(--dg-text-muted)' }}>
                    {selectedResident.house} House • {selectedResident.bedNumber} •{' '}
                    {selectedResident.fellowship}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close Resident 360 Drawer"
                onClick={() => setSelectedResidentId(null)}
                className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Balance Due
                </p>
                <p className="text-lg font-bold tabular-nums mt-0.5">
                  ${selectedResident.balanceDue.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Meetings
                </p>
                <p className="text-lg font-bold tabular-nums mt-0.5">
                  {selectedResident.meetingsThisWeek}/{selectedResident.meetingsRequired}
                </p>
              </div>
              <div className="rounded-xl p-3" style={{ backgroundColor: 'var(--dg-surface-muted)' }}>
                <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--dg-text-muted)' }}>
                  Handbook
                </p>
                <p className="text-sm font-bold mt-1">
                  {selectedResident.rulesSigned ? 'Signed' : 'Pending'}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                Intake &amp; Contact Record ({selectedResident.source === 'google_forms' ? 'Google Forms' : 'In-App'})
              </h3>
              <div className="rounded-xl border p-3.5 space-y-1.5" style={{ borderColor: 'var(--dg-border)' }}>
                <p><strong>Email:</strong> {selectedResident.email}</p>
                <p><strong>SMS Phone:</strong> {selectedResident.phone}</p>
                <p><strong>Venmo:</strong> {selectedResident.venmoHandle}</p>
                <p><strong>Clean Date:</strong> {selectedResident.cleanDate}</p>
                <p><strong>Emergency Contact:</strong> {selectedResident.emergencyContact}</p>
                <p><strong>Employment / Re-Entry:</strong> {selectedResident.employmentNotes}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                Compliance Snapshot
              </h3>
              <div className="rounded-xl border p-3.5 space-y-1.5" style={{ borderColor: 'var(--dg-border)' }}>
                <p>
                  <strong>Latest Curfew:</strong>{' '}
                  {residentCurfew[0]
                    ? `${residentCurfew[0].status.replace('_', ' ')} (${residentCurfew[0].checkInTime})`
                    : 'No missed curfews'}
                </p>
                <p>
                  <strong>Latest 12-Panel UA:</strong>{' '}
                  {residentUa[0]
                    ? `${residentUa[0].result.replace('_', ' ')} (${residentUa[0].loggedAt})`
                    : 'On schedule'}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="font-bold uppercase tracking-wider text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                Payment History ({residentTxHistory.length})
              </h3>
              <div className="space-y-2">
                {residentTxHistory.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl border p-3 flex items-center justify-between gap-2"
                    style={{ borderColor: 'var(--dg-border)' }}
                  >
                    <div>
                      <p className="font-bold">{tx.periodLabel}</p>
                      <p className="text-[11px]" style={{ color: 'var(--dg-text-muted)' }}>
                        {tx.recordedAt} • {tx.method} • {tx.referenceCode}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold tabular-nums">${tx.amount.toFixed(2)}</p>
                      <p className="text-[10px] uppercase font-bold">{tx.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => openRecordModal(selectedResident)}
                className="flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Record Payment
              </button>
              <button
                type="button"
                onClick={() =>
                  setNotifyModal({
                    resident: selectedResident,
                    tx: residentTxHistory[0],
                    type: selectedResident.balanceDue > 0 ? 'reminder' : 'receipt',
                  })
                }
                className="flex-1 py-2.5 rounded-xl border text-xs font-bold cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                Send Receipt / Alert
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPaymentModal(null)}
        >
          <form
            onSubmit={handleSavePayment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border p-5 shadow-2xl space-y-4"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-newsreader text-lg font-semibold">
                Record Payment — {paymentModal.resident.name}
              </h3>
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Amount ($)</label>
                <input
                  type="number"
                  min="1"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full rounded-xl border px-3 py-2 text-xs tabular-nums"
                  style={{
                    backgroundColor: 'var(--dg-surface-muted)',
                    borderColor: 'var(--dg-border)',
                    color: 'var(--dg-text)',
                  }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentTransaction['method'])}
                  className="w-full rounded-xl border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--dg-surface-muted)',
                    borderColor: 'var(--dg-border)',
                    color: 'var(--dg-text)',
                  }}
                >
                  <option value="Venmo">Venmo</option>
                  <option value="Cash App">Cash App</option>
                  <option value="Zelle">Zelle</option>
                  <option value="Check">Check</option>
                  <option value="Card">Card</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Billing Period</label>
              <input
                type="text"
                value={payPeriod}
                onChange={(e) => setPayPeriod(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                  color: 'var(--dg-text)',
                }}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">
                Venmo / Transaction Reference Code
              </label>
              <input
                type="text"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="e.g. VNM-90244"
                className="w-full rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--dg-surface-muted)',
                  borderColor: 'var(--dg-border)',
                  color: 'var(--dg-text)',
                }}
              />
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={autoReceipt}
                onChange={(e) => setAutoReceipt(e.target.checked)}
              />
              <span>Automatically push an in-app payment receipt notification</span>
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPaymentModal(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                Save Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Multi-Channel Notification Dispatch Modal (In-App Push, SMS, Gmail) */}
      {notifyModal && notifyCopy && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNotifyModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border p-5 shadow-2xl space-y-4"
            style={{ backgroundColor: 'var(--dg-surface)', borderColor: 'var(--dg-border)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-newsreader text-lg font-semibold flex items-center gap-2">
                  {notifyModal.type === 'receipt' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  )}
                  <span>
                    {notifyModal.type === 'receipt'
                      ? 'Send Payment Receipt'
                      : 'Send Past-Due Balance Alert'}
                  </span>
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--dg-text-muted)' }}>
                  To: {notifyModal.resident.name} • {notifyModal.resident.phone} •{' '}
                  {notifyModal.resident.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifyModal(null)}
                className="w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNotifyModal({ ...notifyModal, type: 'receipt' })}
                className="flex-1 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                style={
                  notifyModal.type === 'receipt'
                    ? { backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }
                    : { borderColor: 'var(--dg-border)' }
                }
              >
                Payment Receipt
              </button>
              <button
                type="button"
                onClick={() => setNotifyModal({ ...notifyModal, type: 'reminder' })}
                className="flex-1 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                style={
                  notifyModal.type === 'reminder'
                    ? { backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }
                    : { borderColor: 'var(--dg-border)' }
                }
              >
                Outstanding Reminder
              </button>
            </div>

            <div
              className="rounded-xl border p-3.5 text-xs leading-relaxed"
              style={{ backgroundColor: 'var(--dg-surface-muted)', borderColor: 'var(--dg-border)' }}
            >
              <p className="font-bold mb-1">{notifyCopy.pushTitle}</p>
              <p>{notifyCopy.smsBody}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  sendPaymentNotification({
                    residentId: notifyModal.resident.id,
                    transactionId: notifyModal.tx?.id,
                    channel: 'in_app',
                    type: notifyModal.type,
                    title: notifyCopy.pushTitle,
                    body: notifyCopy.smsBody,
                  });
                  setNotifyModal(null);
                }}
                className="py-2.5 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: 'var(--dg-accent)', color: 'var(--dg-accent-fg)' }}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>In-App Push</span>
              </button>

              <a
                href={buildSmsPaymentUri(notifyModal.resident.phone, notifyCopy.smsBody)}
                onClick={() =>
                  sendPaymentNotification({
                    residentId: notifyModal.resident.id,
                    transactionId: notifyModal.tx?.id,
                    channel: 'sms',
                    type: notifyModal.type,
                    title: notifyCopy.pushTitle,
                    body: `SMS launched for ${notifyModal.resident.phone}`,
                  })
                }
                className="py-2.5 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Open SMS Text</span>
              </a>

              <button
                type="button"
                disabled={busyGmail}
                onClick={handleDispatchGmail}
                className="py-2.5 px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                style={{ borderColor: 'var(--dg-border)' }}
              >
                <Mail className="w-3.5 h-3.5 text-rose-600" />
                <span>Send via Gmail</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(notifyCopy.smsBody);
                    showToast('SMS message text copied to clipboard');
                  } catch {
                    showToast('Copy unavailable — use Open SMS Text');
                  }
                }}
                className="text-xs font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer"
                style={{ color: 'var(--dg-text-muted)' }}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy SMS text</span>
              </button>
              <span className="text-[11px] inline-flex items-center gap-1" style={{ color: 'var(--dg-text-muted)' }}>
                <User className="w-3 h-3" />
                <span>{notifyModal.resident.house} House</span>
              </span>
            </div>
          </div>
        </div>
      )}

      <WorkspaceConfirmModal
        request={confirmReq}
        busy={busyGmail}
        onCancel={() => setConfirmReq(null)}
        onConfirm={() => {
          if (confirmReq) {
            void confirmReq.onConfirm();
          }
        }}
      />
    </div>
  );
};
