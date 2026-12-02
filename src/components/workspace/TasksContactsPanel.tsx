import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Circle,
  Plus,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { HANDBOOK_HOW_TO_STEPS } from '../../data/nashvilleHandbookData';
import {
  createGoogleContact,
  createGoogleTask,
  ensureDryGroundTaskList,
  listGoogleContacts,
  listGoogleTasks,
  toggleGoogleTaskStatus,
  type GoogleContactItem,
  type GoogleTaskItem,
  type GoogleTaskList,
} from '../../lib/workspaceSuiteApi';

interface TasksContactsPanelProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

const HOUSE_KEY_CONTACTS = [
  {
    givenName: 'Jon',
    familyName: 'Boucher',
    title: 'Founder & Director',
    organization: 'Dry Ground Recovery Housing',
    phone: '(615) 707-3969',
    email: 'admissions@drygroundrecovery.org',
    notes: 'Nashville sober living founder — Creekside, Whitaker & Benzing houses.',
  },
  {
    givenName: 'Marcus',
    familyName: 'Thorne',
    title: 'Creekside House Manager',
    organization: 'Dry Ground Recovery Housing',
    phone: '(615) 707-3969',
    email: 'marcus@drygroundrecovery.org',
    notes: 'Curfew passes, UA check-ins, and weekly house meetings.',
  },
  {
    givenName: 'Dave',
    familyName: 'Miller',
    title: '12-Step Sponsor (8 Yrs Clean)',
    organization: 'Nashville NA / AA Network',
    phone: '(615) 555-0148',
    email: '',
    notes: 'Evening step-work calls and Thursday NA carpool.',
  },
];

export const TasksContactsPanel: React.FC<TasksContactsPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { habits, choreSteps, completedHowToSteps, showToast, recordWorkspaceExport } = useApp();
  const { googleAccessToken } = useAuth();

  // Google Tasks state
  const [taskList, setTaskList] = useState<GoogleTaskList | null>(null);
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Google Contacts state
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactRole, setNewContactRole] = useState('Housemate / Ride Contact');

  const refreshAll = async () => {
    if (!googleAccessToken) return;
    setLoadingTasks(true);
    setLoadingContacts(true);
    try {
      const list = await ensureDryGroundTaskList(googleAccessToken);
      setTaskList(list);
      const [taskItems, contactItems] = await Promise.all([
        listGoogleTasks(googleAccessToken, list.id),
        listGoogleContacts(googleAccessToken).catch(() => []),
      ]);
      setTasks(taskItems);
      setContacts(contactItems);
    } catch (err) {
      onApiError(err);
    } finally {
      setLoadingTasks(false);
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    if (googleAccessToken) {
      void refreshAll();
    }
  }, [googleAccessToken]);

  const handleAddSingleTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create Google Tasks.');
      return;
    }

    const title = newTaskTitle.trim();
    onRequireConfirm({
      title: 'Add Task to Google Tasks?',
      description: `Adds "${title}" to your "${taskList?.title || 'Dry Ground Recovery'}" Google Tasks list.`,
      targetName: title,
      confirmLabel: 'Add Google Task',
      onConfirm: async () => {
        try {
          const list = taskList ?? (await ensureDryGroundTaskList(googleAccessToken));
          setTaskList(list);
          const created = await createGoogleTask(googleAccessToken, list.id, { title });
          setTasks((prev) => [created, ...prev]);
          setNewTaskTitle('');
          showToast('Task added to Google Tasks!');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleToggleTask = (task: GoogleTaskItem) => {
    if (!googleAccessToken || !taskList) return;
    const nextAction = task.status === 'completed' ? 'reopen' : 'mark complete';
    onRequireConfirm({
      title: `${task.status === 'completed' ? 'Reopen' : 'Complete'} Google Task?`,
      description: `Will ${nextAction} "${task.title}" in your Google Tasks list.`,
      targetName: task.title,
      confirmLabel: task.status === 'completed' ? 'Reopen Task' : 'Mark Complete',
      onConfirm: async () => {
        try {
          const updated = await toggleGoogleTaskStatus(googleAccessToken, taskList.id, task);
          setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
          showToast('Google Task updated');
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleBulkSyncTasks = (kind: 'habits' | 'chores' | 'reentry') => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to sync items to Google Tasks.');
      return;
    }

    const itemsToPush =
      kind === 'habits'
        ? habits.filter((h) => !h.completed).map((h) => ({ title: h.title, notes: h.badgeText }))
        : kind === 'chores'
          ? choreSteps
              .filter((c) => !c.done)
              .map((c) => ({ title: `Creekside Chore: ${c.label}`, notes: 'Due before 9:00 PM' }))
          : HANDBOOK_HOW_TO_STEPS.filter((s) => !completedHowToSteps.includes(s.stepNumber))
              .slice(0, 6)
              .map((s) => ({
                title: `Re-Entry Step ${s.stepNumber}: ${s.title}`,
                notes: s.summary,
              }));

    if (itemsToPush.length === 0) {
      showToast('All items in that group are already completed!');
      return;
    }

    const label =
      kind === 'habits'
        ? 'Open Daily Recovery Habits'
        : kind === 'chores'
          ? 'Pending Creekside House Chores'
          : 'Pending 10-Step Re-Entry Items';

    onRequireConfirm({
      title: `Sync ${itemsToPush.length} Item(s) to Google Tasks?`,
      description: `Creates ${itemsToPush.length} task(s) from ${label} in your "Dry Ground Recovery" Google Tasks list.`,
      targetName: `${label} (${itemsToPush.length} tasks)`,
      confirmLabel: `Sync ${itemsToPush.length} Task(s)`,
      onConfirm: async () => {
        try {
          const list = taskList ?? (await ensureDryGroundTaskList(googleAccessToken));
          setTaskList(list);
          const createdAll: GoogleTaskItem[] = [];
          for (const item of itemsToPush) {
            const c = await createGoogleTask(googleAccessToken, list.id, item);
            createdAll.push(c);
          }
          setTasks((prev) => [...createdAll, ...prev]);
          recordWorkspaceExport({
            provider: 'google_tasks',
            fileId: list.id,
            fileName: `${label} (${createdAll.length})`,
            webViewLink: 'https://tasks.google.com/',
            exportType: 'Google Tasks Sync',
            rowCount: createdAll.length,
          });
          showToast(`Synced ${createdAll.length} task(s) to Google Tasks!`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleSavePresetContact = (preset: (typeof HOUSE_KEY_CONTACTS)[number]) => {
    if (!googleAccessToken) {
      showToast('Sign in with Google first to save contacts.');
      return;
    }
    const fullName = `${preset.givenName} ${preset.familyName}`.trim();
    onRequireConfirm({
      title: `Save ${fullName} to Google Contacts?`,
      description: `Creates a new contact entry in your Google Contacts for ${fullName} (${preset.title}, ${preset.phone}).`,
      targetName: `${fullName} — ${preset.organization}`,
      confirmLabel: 'Save Contact',
      onConfirm: async () => {
        try {
          const saved = await createGoogleContact(googleAccessToken, preset);
          setContacts((prev) => [saved, ...prev]);
          recordWorkspaceExport({
            provider: 'google_contacts',
            fileId: saved.resourceName,
            fileName: saved.displayName,
            webViewLink: 'https://contacts.google.com/',
            exportType: 'Google Contact Saved',
            rowCount: 1,
          });
          showToast(`${fullName} saved to Google Contacts!`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const handleCreateCustomContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) {
      showToast('Enter a contact name first.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google first to create contacts.');
      return;
    }

    const parts = newContactName.trim().split(/\s+/);
    const givenName = parts[0];
    const familyName = parts.slice(1).join(' ');

    onRequireConfirm({
      title: `Add ${newContactName.trim()} to Google Contacts?`,
      description: `Saves this housemate, employer, or sponsor contact to your Google Contacts directory.`,
      targetName: `${newContactName.trim()} (${newContactRole})`,
      confirmLabel: 'Create Contact',
      onConfirm: async () => {
        try {
          const saved = await createGoogleContact(googleAccessToken, {
            givenName,
            familyName,
            phone: newContactPhone.trim(),
            email: newContactEmail.trim(),
            title: newContactRole.trim(),
            organization: 'Dry Ground Recovery Network',
          });
          setContacts((prev) => [saved, ...prev]);
          setNewContactName('');
          setNewContactPhone('');
          setNewContactEmail('');
          showToast(`${saved.displayName} added to Google Contacts!`);
        } catch (err) {
          onApiError(err);
        }
      },
    });
  };

  const filteredContacts = contacts.filter((c) => {
    const q = contactSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      c.displayName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.organization.toLowerCase().includes(q)
    );
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Google Tasks Sync */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-emerald-700" />
              <span>Google Tasks — Daily Recovery &amp; Chores</span>
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              List: <span className="font-semibold text-slate-700">{taskList?.title || 'Dry Ground Recovery'}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={!googleAccessToken || loadingTasks}
            onClick={refreshAll}
            className="text-[11px] font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3 h-3 ${loadingTasks ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        {/* One-Click Sync Buttons */}
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => handleBulkSyncTasks('habits')}
            className="px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-950 text-[11px] font-bold cursor-pointer"
          >
            Sync Habits ({habits.filter((h) => !h.completed).length})
          </button>
          <button
            type="button"
            onClick={() => handleBulkSyncTasks('chores')}
            className="px-2.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold cursor-pointer"
          >
            Sync Chores ({choreSteps.filter((c) => !c.done).length})
          </button>
          <button
            type="button"
            onClick={() => handleBulkSyncTasks('reentry')}
            className="px-2.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-950 text-[11px] font-bold cursor-pointer"
          >
            Sync Re-Entry
          </button>
        </div>

        <form onSubmit={handleAddSingleTask} className="flex gap-2">
          <input
            type="text"
            aria-label="New Google Task title"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a recovery or house task..."
            className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-[#102E24] hover:bg-[#1B4637] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>

        {tasks.length === 0 ? (
          <p className="text-xs text-stone-500 bg-[#FAF8F4] rounded-xl border border-stone-200 p-3">
            {googleAccessToken
              ? 'Your Dry Ground Recovery Google Tasks list is clear — push open habits, chores, or add a task above.'
              : 'Sign in with Google above to sync habits, chores, and re-entry steps with Google Tasks.'}
          </p>
        ) : (
          <div className="space-y-1.5 max-h-[290px] overflow-y-auto pr-1">
            {tasks.map((t) => {
              const done = t.status === 'completed';
              return (
                <div
                  key={t.id}
                  className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 flex items-start gap-2.5"
                >
                  <button
                    type="button"
                    aria-label={`Toggle task ${t.title}`}
                    onClick={() => handleToggleTask(t)}
                    className="mt-0.5 text-emerald-700 cursor-pointer shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4 text-stone-400" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-semibold ${
                        done ? 'line-through text-stone-400' : 'text-slate-900'
                      }`}
                    >
                      {t.title}
                    </p>
                    {t.notes && <p className="text-[10px] text-stone-500 truncate">{t.notes}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Right: Google Contacts / People API */}
      <section className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-700" />
              <span>Google Contacts — Sponsors, Staff &amp; Rides</span>
            </h2>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Keep Dry Ground leadership, sponsors, and housemate carpool contacts synced on your phone.
            </p>
          </div>
          <span className="text-[10px] font-bold text-stone-500">
            {loadingContacts ? 'Loading...' : `${contacts.length} synced`}
          </span>
        </div>

        {/* One-Click Save Key Dry Ground Contacts */}
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
            Quick Save Dry Ground Directory to Your Google Contacts
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {HOUSE_KEY_CONTACTS.map((c) => (
              <button
                key={c.givenName + c.familyName}
                type="button"
                onClick={() => handleSavePresetContact(c)}
                className="text-left rounded-xl border border-stone-200 bg-[#FAF8F4] hover:border-emerald-600 p-2.5 transition cursor-pointer"
              >
                <p className="text-xs font-bold text-slate-900 truncate">
                  {c.givenName} {c.familyName}
                </p>
                <p className="text-[10px] text-stone-500 truncate">{c.title}</p>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 mt-1">
                  <UserPlus className="w-3 h-3" />
                  <span>Save Contact</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Add Custom Contact Form */}
        <form onSubmit={handleCreateCustomContact} className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-100">
          <input
            type="text"
            aria-label="New contact name"
            value={newContactName}
            onChange={(e) => setNewContactName(e.target.value)}
            placeholder="Name (e.g., Brandon T.)"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            aria-label="New contact phone"
            value={newContactPhone}
            onChange={(e) => setNewContactPhone(e.target.value)}
            placeholder="Phone (615-...)"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
          />
          <input
            type="email"
            aria-label="New contact email"
            value={newContactEmail}
            onChange={(e) => setNewContactEmail(e.target.value)}
            placeholder="Email (optional)"
            className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              aria-label="Contact role"
              value={newContactRole}
              onChange={(e) => setNewContactRole(e.target.value)}
              placeholder="Role"
              className="flex-1 min-w-0 rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Save
            </button>
          </div>
        </form>

        {/* Live Google Contacts Search & List */}
        <div className="space-y-1.5 pt-1 border-t border-stone-100">
          <input
            type="text"
            aria-label="Search Google Contacts"
            value={contactSearch}
            onChange={(e) => setContactSearch(e.target.value)}
            placeholder="Search your Google Contacts..."
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 text-xs"
          />
          {filteredContacts.length === 0 ? (
            <p className="text-xs text-stone-500 bg-[#FAF8F4] rounded-xl border border-stone-200 p-3">
              {googleAccessToken
                ? 'No matching Google Contacts found yet.'
                : 'Sign in with Google above to browse and save contacts via People API.'}
            </p>
          ) : (
            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
              {filteredContacts.slice(0, 15).map((c) => (
                <div
                  key={c.resourceName}
                  className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{c.displayName}</p>
                    <p className="text-[10px] text-stone-500 truncate">
                      {[c.organization, c.phone, c.email].filter(Boolean).join(' • ') || 'Contact'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
