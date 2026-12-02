import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Car,
  ExternalLink,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
} from 'lucide-react';
import type { WorkspaceConfirmRequest } from '../WorkspaceConfirmModal';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  CHAT_CONSOLE_CONFIG_URL,
  createGoogleChatSpace,
  listGoogleChatMessages,
  listGoogleChatSpaces,
  postGoogleChatMessage,
  type GoogleChatMessage,
  type GoogleChatSpace,
} from '../../lib/workspaceSuiteApi';

interface ChatRidesPanelProps {
  onRequireConfirm: (req: WorkspaceConfirmRequest) => void;
  onApiError: (err: unknown) => void;
}

export const ChatRidesPanel: React.FC<ChatRidesPanelProps> = ({
  onRequireConfirm,
  onApiError,
}) => {
  const { showToast, submitRequest, recordWorkspaceExport } = useApp();
  const { googleAccessToken } = useAuth();

  const [spaces, setSpaces] = useState<GoogleChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<GoogleChatSpace | null>(null);
  const [messages, setMessages] = useState<GoogleChatMessage[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [chatApiError, setChatApiError] = useState<string | null>(null);

  const [newSpaceName, setNewSpaceName] = useState('Dry Ground Nashville — Cross-House Rides');
  const [messageText, setMessageText] = useState('');

  // Quick Cross-House Ride Share Builder
  const [rideType, setRideType] = useState<'Offering Ride' | 'Need Ride'>('Offering Ride');
  const [fromHouse, setFromHouse] = useState('Creekside (3913 Creekside Dr)');
  const [destination, setDestination] = useState('NA Recovery Together — 890 Thompson Ln (7:30 PM)');
  const [seatsAvailable, setSeatsAvailable] = useState('3 seats');

  const fetchSpaces = async () => {
    if (!googleAccessToken) return;
    setLoadingSpaces(true);
    setChatApiError(null);
    try {
      const list = await listGoogleChatSpaces(googleAccessToken);
      setSpaces(list);
      if (list.length > 0 && !selectedSpace) {
        setSelectedSpace(list[0]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load Google Chat spaces.';
      if (msg === 'GOOGLE_TOKEN_EXPIRED') {
        onApiError(err);
      } else {
        setChatApiError(msg);
      }
    } finally {
      setLoadingSpaces(false);
    }
  };

  const fetchMessages = async (space: GoogleChatSpace) => {
    if (!googleAccessToken) return;
    setLoadingMsgs(true);
    try {
      const list = await listGoogleChatMessages(googleAccessToken, space.name);
      setMessages(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load space messages.';
      if (msg === 'GOOGLE_TOKEN_EXPIRED') {
        onApiError(err);
      } else {
        setChatApiError(msg);
      }
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    if (googleAccessToken) {
      void fetchSpaces();
    }
  }, [googleAccessToken]);

  useEffect(() => {
    if (googleAccessToken && selectedSpace) {
      void fetchMessages(selectedSpace);
    }
  }, [googleAccessToken, selectedSpace]);

  const applyRideTemplate = () => {
    setMessageText(
      `[DRY GROUND RIDE BOARD — ${rideType.toUpperCase()}]\n` +
        `Pickup: ${fromHouse}\n` +
        `Destination: ${destination}\n` +
        `Capacity: ${seatsAvailable} • Reply here to claim a seat before departure.`
    );
  };

  const handleCreateSpace = () => {
    if (!newSpaceName.trim()) {
      showToast('Enter a space name first.');
      return;
    }
    if (!googleAccessToken) {
      showToast('Sign in with Google Workspace first.');
      return;
    }
    onRequireConfirm({
      title: 'Create Google Chat Space?',
      description:
        'Creates a new Google Chat space for Dry Ground Recovery housemates and cross-house coordination.',
      targetName: newSpaceName.trim(),
      confirmLabel: 'Create Space',
      onConfirm: async () => {
        try {
          const created = await createGoogleChatSpace(googleAccessToken, newSpaceName.trim());
          setSpaces((prev) => [created, ...prev]);
          setSelectedSpace(created);
          recordWorkspaceExport({
            provider: 'google_chat',
            fileId: created.name,
            fileName: created.displayName || newSpaceName.trim(),
            webViewLink: 'https://chat.google.com/',
            exportType: 'Google Chat Space',
            rowCount: 1,
          });
          showToast(`Google Chat space "${created.displayName || newSpaceName}" created!`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unable to create Chat space.';
          if (msg === 'GOOGLE_TOKEN_EXPIRED') onApiError(err);
          else setChatApiError(msg);
        }
      },
    });
  };

  const handlePostMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      showToast('Enter a message or click Fill Ride Post first.');
      return;
    }
    if (!googleAccessToken || !selectedSpace) {
      showToast('Select a Google Chat space (or use Post to In-App House Ride Board below).');
      return;
    }

    onRequireConfirm({
      title: 'Post Message to Google Chat?',
      description: `Sends your message on your behalf to "${
        selectedSpace.displayName || selectedSpace.name
      }": "${messageText.trim().slice(0, 120)}${messageText.length > 120 ? '...' : ''}"`,
      targetName: selectedSpace.displayName || selectedSpace.name,
      confirmLabel: 'Send to Google Chat',
      onConfirm: async () => {
        try {
          const sent = await postGoogleChatMessage(
            googleAccessToken,
            selectedSpace.name,
            messageText.trim()
          );
          setMessages((prev) => [...prev, sent]);
          setMessageText('');
          showToast('Message posted to Google Chat!');
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unable to post to Google Chat.';
          if (msg === 'GOOGLE_TOKEN_EXPIRED') onApiError(err);
          else setChatApiError(msg);
        }
      },
    });
  };

  const handlePostLocalRideBoard = () => {
    const body =
      messageText.trim() ||
      `${rideType}: ${fromHouse} -> ${destination} (${seatsAvailable}).`;
    const houseKey = fromHouse.startsWith('Whitaker')
      ? 'Whitaker'
      : fromHouse.startsWith('Benzing')
        ? 'Benzing'
        : 'Creekside';
    submitRequest({
      house: houseKey,
      category: 'ride',
      subject: `${rideType}: ${destination.slice(0, 80)}`,
      details: body,
      confidential: false,
    });
    setMessageText('');
  };

  return (
    <div className="space-y-4">
      {/* Prerequisite & Error Banner (Required by Google Chat API guidance) */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 space-y-1.5">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Google Chat API Prerequisites (Business/Workspace Domain)</p>
            <p className="text-[11px] leading-relaxed text-amber-900">
              Calling Google Chat Spaces requires (1) a Business or Enterprise Google Workspace
              account (consumer <span className="font-mono">@gmail.com</span> accounts are not
              supported by Google Chat API) and (2) configuring the Chat app name/avatar once in{' '}
              <a
                href={CHAT_CONSOLE_CONFIG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold inline-flex items-center gap-0.5 text-amber-950"
              >
                <span>Google Cloud Console &gt; Chat API Configuration</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              . You can also post directly to the Dry Ground House Ride Board below anytime.
            </p>
          </div>
        </div>
        {chatApiError && (
          <div className="rounded-xl bg-white border border-amber-300 px-3 py-2 text-[11px] font-medium text-red-800">
            <strong>Google Chat API Response:</strong> {chatApiError}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Google Chat Spaces & New Space Creator */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-emerald-700" />
              <span>House Chat Spaces</span>
            </h2>
            <button
              type="button"
              disabled={!googleAccessToken || loadingSpaces}
              onClick={fetchSpaces}
              className="text-[11px] font-semibold text-emerald-800 hover:underline inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${loadingSpaces ? 'animate-spin' : ''}`} />
              <span>Load Spaces</span>
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              aria-label="New Google Chat space name"
              value={newSpaceName}
              onChange={(e) => setNewSpaceName(e.target.value)}
              placeholder="Space name (e.g., Creekside Rides)"
              className="flex-1 rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="button"
              onClick={handleCreateSpace}
              className="px-3 py-2 rounded-xl bg-[#102E24] hover:bg-[#1A4335] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Space</span>
            </button>
          </div>

          {spaces.length === 0 ? (
            <div className="rounded-xl bg-[#FAF8F4] border border-stone-200 p-3 text-xs text-stone-500 space-y-1.5">
              <p className="font-semibold text-slate-700">Suggested Dry Ground Channels:</p>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>Creekside House — Daily Check-Ins &amp; Chores</li>
                <li>Whitaker &amp; Benzing — Evening Meeting Carpools</li>
                <li>All 3 Houses — Nashville Rides &amp; Job Leads</li>
              </ul>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto">
              {spaces.map((sp) => {
                const active = selectedSpace?.name === sp.name;
                return (
                  <button
                    key={sp.name}
                    type="button"
                    onClick={() => setSelectedSpace(sp)}
                    className={`w-full text-left rounded-xl px-3 py-2 border text-xs transition cursor-pointer ${
                      active
                        ? 'bg-[#102E24] text-white border-[#102E24]'
                        : 'bg-[#FAF8F4] text-slate-800 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    <p className="font-bold truncate">{sp.displayName || sp.name}</p>
                    <p className={`text-[10px] ${active ? 'text-emerald-200' : 'text-stone-500'}`}>
                      {sp.spaceType || 'SPACE'}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Cross-House Ride Share Composer & Space Stream */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#102E24] flex items-center gap-1.5">
              <Car className="w-4 h-4 text-emerald-700" />
              <span>Cross-House Ride Share &amp; Community Chat</span>
            </h2>
            <button
              type="button"
              onClick={applyRideTemplate}
              className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-[11px] font-bold cursor-pointer"
            >
              Fill Ride Post
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              aria-label="Ride post type"
              value={rideType}
              onChange={(e) => setRideType(e.target.value as 'Offering Ride' | 'Need Ride')}
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-2 text-xs text-slate-900"
            >
              <option value="Offering Ride">Offering Ride</option>
              <option value="Need Ride">Need Ride</option>
            </select>
            <select
              aria-label="Origin house"
              value={fromHouse}
              onChange={(e) => setFromHouse(e.target.value)}
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-2 text-xs text-slate-900"
            >
              <option value="Creekside (3913 Creekside Dr)">Creekside House</option>
              <option value="Whitaker (5169 Whitaker Dr)">Whitaker House</option>
              <option value="Benzing (83 Benzing Rd)">Benzing House</option>
            </select>
            <input
              type="text"
              aria-label="Seats available"
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              placeholder="e.g., 3 seats"
              className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-2.5 py-2 text-xs text-slate-900"
            />
          </div>

          <input
            type="text"
            aria-label="Ride destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination (e.g., NA Meeting, WeGo Transit Hub, Work Shift)"
            className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-900"
          />

          {/* Messages Feed for selected Space */}
          {selectedSpace && (
            <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 max-h-[160px] overflow-y-auto space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <span>Messages in {selectedSpace.displayName || selectedSpace.name}</span>
                {loadingMsgs && <span>Loading...</span>}
              </div>
              {messages.length === 0 ? (
                <p className="text-xs text-stone-500">No messages in this space yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.name} className="bg-white rounded-lg border border-stone-200 px-2.5 py-1.5">
                    <p className="text-[10px] font-bold text-emerald-800">
                      {m.sender?.displayName || 'House Member'}
                    </p>
                    <p className="text-xs text-slate-800 whitespace-pre-wrap">{m.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          <form onSubmit={handlePostMessage} className="space-y-2">
            <textarea
              rows={3}
              aria-label="Chat or ride message"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Write a housemate update or cross-house ride share post..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#102E24] hover:bg-[#1B4637] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post to Google Chat</span>
              </button>
              <button
                type="button"
                onClick={handlePostLocalRideBoard}
                className="px-3.5 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Car className="w-3.5 h-3.5" />
                <span>Post to In-App Ride Board</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
