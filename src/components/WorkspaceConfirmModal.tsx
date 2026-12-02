import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';

export interface WorkspaceConfirmRequest {
  title: string;
  description: string;
  targetName: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}

interface WorkspaceConfirmModalProps {
  request: WorkspaceConfirmRequest | null;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const WorkspaceConfirmModal: React.FC<WorkspaceConfirmModalProps> = ({
  request,
  busy = false,
  onCancel,
  onConfirm,
}) => {
  if (!request) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => !busy && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white text-slate-900 rounded-3xl border border-stone-200 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              request.destructive
                ? 'bg-red-100 text-red-700'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {request.destructive ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <h3 id="workspace-confirm-title" className="text-base font-bold text-slate-900">
              {request.title}
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">{request.description}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FAF8F4] border border-stone-200 px-3.5 py-2.5 text-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Target in Google Workspace
          </p>
          <p className="font-semibold text-slate-900 mt-0.5 break-words">{request.targetName}</p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 ${
              request.destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#102E24] hover:bg-[#1A4335]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{busy ? 'Working...' : request.confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
