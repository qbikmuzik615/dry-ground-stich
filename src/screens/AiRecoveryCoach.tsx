import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Compass,
  ExternalLink,
  Globe,
  MapPin,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Sparkles,
  Volume2,
  Wind,
  X,
  Zap,
  MessageSquare,
} from 'lucide-react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

interface GroundingSource {
  type: 'maps' | 'web';
  title: string;
  uri: string;
}

interface CoachMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  sources?: GroundingSource[];
}

const HALT_QUICK_PROMPTS = [
  { label: 'Craving / Trigger Alert', prompt: 'I am having a strong craving right now. Walk me through a grounded 5-minute urge-surfing plan.' },
  { label: 'Anxious / Can’t Sleep', prompt: 'My mind is racing tonight and I cannot sleep. Help me settle down calmly at Creekside House.' },
  { label: 'Lonely / Isolated', prompt: 'I am feeling lonely and tempted to isolate. Help me reach out to my sponsor or house brothers.' },
  { label: 'Step 4 Inventory', prompt: 'I am working on Step 4 with my sponsor. Help me break down a resentment honestly without shame.' },
];

const BREATH_PHASES = [
  { label: 'Inhale Slowly', color: 'text-cyan-300', ring: 'border-cyan-400 scale-110' },
  { label: 'Hold Gently', color: 'text-emerald-300', ring: 'border-emerald-400 scale-110' },
  { label: 'Exhale Completely', color: 'text-amber-300', ring: 'border-amber-400 scale-95' },
  { label: 'Rest & Hold', color: 'text-sky-200', ring: 'border-sky-400 scale-95' },
] as const;

function encodePcm16ToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodeBase64Pcm24ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export const AiRecoveryCoach: React.FC = () => {
  const { navigate, showToast } = useApp();
  const { apiFetch } = useAuth();

  const [tab, setTab] = useState<'chat' | 'voice'>('chat');
  const [speedMode, setSpeedMode] = useState<'general' | 'fast' | 'grounded'>('general');
  const [showBreathModal, setShowBreathModal] = useState(false);
  const [breathTick, setBreathTick] = useState(0);
  const [showAnchorModal, setShowAnchorModal] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 'welcome-coach',
      role: 'model',
      text: "Hey Jordan — I'm here with you. Whether you want to ride out a craving, run a HALT check, prep for Step 4, or find an NA/AA meeting near 37211 tonight, we can take it one step at a time.",
    },
  ]);

  useEffect(() => {
    if (!showBreathModal) {
      setBreathTick(0);
      return;
    }
    const interval = setInterval(() => {
      setBreathTick((t) => (t + 1) % 16);
    }, 1000);
    return () => clearInterval(interval);
  }, [showBreathModal]);

  // Live Voice state
  const [voiceState, setVoiceState] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [coachTranscript, setCoachTranscript] = useState('');
  const [voiceLog, setVoiceLog] = useState<Array<{ id: string; speaker: 'You' | 'Coach'; text: string }>>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const micMutedRef = useRef(false);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const stopAllScheduledAudio = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // ignore
      }
    }
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    }
  }, []);

  const stopVoiceSession = useCallback(() => {
    stopAllScheduledAudio();

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    setVoiceState('idle');
    setMicMuted(false);
  }, [stopAllScheduledAudio]);

  useEffect(() => {
    return () => {
      stopVoiceSession();
    };
  }, [stopVoiceSession]);

  const enqueueOutputPcm = useCallback((base64Audio: string) => {
    const outCtx = outputCtxRef.current;
    if (!outCtx) return;
    const samples = decodeBase64Pcm24ToFloat32(base64Audio);
    if (samples.length === 0) return;

    const buffer = outCtx.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    source.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  }, []);

  const startVoiceSession = async () => {
    if (voiceState === 'connecting' || voiceState === 'live') return;
    setVoiceError(null);
    setVoiceState('connecting');
    setUserTranscript('');
    setCoachTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (micMutedRef.current) return;
          if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
          const pcmFloat = event.inputBuffer.getChannelData(0);
          const base64 = encodePcm16ToBase64(pcmFloat);
          wsRef.current.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.ready) {
            setVoiceState('live');
            showToast('Live Voice Coach connected — speak naturally');
          }
          if (msg.audio) {
            enqueueOutputPcm(msg.audio);
          }
          if (msg.interrupted) {
            stopAllScheduledAudio();
          }
          if (msg.inputTranscript) {
            setUserTranscript((prev) => `${prev}${msg.inputTranscript}`);
          }
          if (msg.outputTranscript) {
            setCoachTranscript((prev) => `${prev}${msg.outputTranscript}`);
          }
          if (msg.turnComplete) {
            setUserTranscript((u) => {
              if (u.trim()) {
                setVoiceLog((log) => [...log.slice(-8), { id: `u-${Date.now()}`, speaker: 'You', text: u.trim() }]);
              }
              return '';
            });
            setCoachTranscript((c) => {
              if (c.trim()) {
                setVoiceLog((log) => [...log.slice(-8), { id: `c-${Date.now()}`, speaker: 'Coach', text: c.trim() }]);
              }
              return '';
            });
          }
          if (msg.error) {
            setVoiceError(msg.error);
            setVoiceState('error');
            stopVoiceSession();
          }
          if (msg.closed) {
            stopVoiceSession();
          }
        } catch {
          // ignore malformed payload
        }
      };

      ws.onerror = () => {
        setVoiceError('Could not connect to live voice session. Try again or use Text Coach.');
        setVoiceState('error');
        stopVoiceSession();
      };

      ws.onclose = () => {
        setVoiceState((prev) => (prev === 'error' ? 'error' : 'idle'));
      };
    } catch (error) {
      const msg =
        error instanceof Error && error.name === 'NotAllowedError'
          ? 'Microphone access was blocked. Allow microphone permission or switch to Text Coach.'
          : 'Microphone unavailable in this browser. Switch to Text Coach anytime.';
      setVoiceError(msg);
      setVoiceState('error');
      stopVoiceSession();
    }
  };

  const sendChatMessage = async (promptText?: string) => {
    const clean = (promptText ?? input).trim();
    if (!clean || sending) return;

    const userMsg: CoachMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!promptText) setInput('');
    setSending(true);

    try {
      if (speedMode === 'grounded') {
        const grounded = await apiFetch<{
          summary: string;
          sources: GroundingSource[];
        }>('/api/ai/meetings-search', {
          method: 'POST',
          body: JSON.stringify({
            query: clean,
            fellowship: 'ALL',
            lat: 36.0794,
            lng: -86.6789,
          }),
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: grounded.summary,
            sources: grounded.sources || [],
          },
        ]);
      } else {
        const response = await apiFetch<{ reply: string; model: string }>('/api/ai/chat', {
          method: 'POST',
          body: JSON.stringify({
            message: clean,
            mode: speedMode,
            history: messages.map((m) => ({ role: m.role, text: m.text })),
          }),
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `model-${Date.now()}`,
            role: 'model',
            text: response.reply,
            modelUsed: response.model,
          },
        ]);
      }
    } catch (err) {
      const errText =
        err instanceof Error ? err.message : 'Unable to reach your Recovery Coach right now.';
      showToast(errText);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'model',
          text: `I ran into a quick connection issue (${errText}). Take a deep breath — you can try sending again or reach your House Manager anytime.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full h-full bg-[#06151B] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Ambient radial glow matching Approach 3 AI Coach design */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[300px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(16,185,129,0.25) 55%, rgba(6,21,27,0) 100%)',
        }}
      />

      <IOSStatusBar variant="dark" />

      {/* Header */}
      <header className="px-4 py-2 flex items-center justify-between relative z-20 shrink-0 border-b border-white/10">
        <button
          type="button"
          aria-label="Go Back"
          onClick={() => navigate('approach-3-wellness', 'push_back')}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/15 flex items-center justify-center text-white transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="text-center">
          <div className="flex items-center justify-center gap-1.5">
            <DryGroundLogo className="w-6 h-6 rounded-md" />
            <h1 className="text-sm font-bold text-white tracking-tight">Recovery Coach</h1>
          </div>
          <p className="text-[10px] text-cyan-200/80 font-medium">
            Private • Grounded in Dry Ground 12-Step Tools
          </p>
        </div>

        <a
          href="tel:988"
          className="px-2.5 py-1.5 rounded-full bg-red-950/90 border border-red-400/60 text-[10px] font-extrabold text-red-100 hover:bg-red-900 transition inline-flex items-center gap-1 shadow-[0_0_12px_rgba(248,113,113,0.3)]"
        >
          <PhoneCall className="w-3 h-3 text-red-300" />
          988 SOS
        </a>
      </header>

      {/* Direct-Dial House Manager On-Duty Banner */}
      <div className="px-4 pt-2.5 relative z-20 shrink-0">
        <div className="rounded-2xl bg-[#101A2B]/95 border border-[#2A3B56] px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative shrink-0">
              <div className="w-8 h-8 rounded-full bg-[#1E293B] border border-cyan-400/40 flex items-center justify-center text-[11px] font-bold text-cyan-300">
                MT
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#101A2B]" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-white truncate">
                Marcus Thorne{' '}
                <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-semibold">
                  On Duty
                </span>
              </p>
              <p className="text-[10px] text-slate-400 truncate">House Manager • Replies &lt;2m</p>
            </div>
          </div>
          <a
            href="tel:6155550192"
            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold inline-flex items-center gap-1 shrink-0 transition"
          >
            <PhoneCall className="w-3 h-3" />
            Call
          </a>
        </div>
      </div>

      {/* Mode Switcher: Text Coach vs Live Voice */}
      <div className="px-4 pt-3 pb-2 relative z-20 shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-900/90 border border-white/10">
          <button
            type="button"
            onClick={() => {
              if (voiceState === 'live' || voiceState === 'connecting') stopVoiceSession();
              setTab('chat');
            }}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'chat'
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Text Coach</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('voice')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              tab === 'voice'
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Live Voice</span>
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <>
          {/* Mode selector (Deep / Quick / Live Search & Maps) + Grounding Toolkit */}
          <div className="px-4 pb-2 flex items-center justify-between gap-1.5 text-[11px] shrink-0 relative z-20">
            <div className="flex items-center gap-0.5 bg-white/5 border border-white/10 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setSpeedMode('general')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition cursor-pointer ${
                  speedMode === 'general'
                    ? 'bg-white/15 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Deep
              </button>
              <button
                type="button"
                onClick={() => setSpeedMode('fast')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition cursor-pointer ${
                  speedMode === 'fast'
                    ? 'bg-white/15 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3 h-3" />
                Quick
              </button>
              <button
                type="button"
                onClick={() => setSpeedMode('grounded')}
                className={`px-2 py-1 rounded-lg font-semibold flex items-center gap-1 transition cursor-pointer ${
                  speedMode === 'grounded'
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Globe className="w-3 h-3" />
                Search &amp; Maps
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Box Breathing 4-4-4-4"
                onClick={() => setShowBreathModal(true)}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-200 bg-cyan-500/15 border border-cyan-400/30 px-2 py-1 rounded-lg hover:bg-cyan-500/25 transition cursor-pointer"
              >
                <Wind className="w-3 h-3" />
                Breath
              </button>
              <button
                type="button"
                aria-label="My Sober Anchor"
                onClick={() => setShowAnchorModal(true)}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-200 bg-amber-500/15 border border-amber-400/30 px-2 py-1 rounded-lg hover:bg-amber-500/25 transition cursor-pointer"
              >
                <Anchor className="w-3 h-3" />
                Anchor
              </button>
            </div>
          </div>

          {/* Chat Thread */}
          <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-2 space-y-3 relative z-10">
            {/* Compact Hero Orb Header when fresh */}
            {messages.length <= 1 && (
              <div className="flex flex-col items-center text-center py-1">
                <div className="w-20 h-20 rounded-full relative flex items-center justify-center mb-1.5">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/40 via-amber-400/30 to-emerald-500/40 blur-md animate-pulse" />
                  <div className="w-16 h-16 rounded-full border border-cyan-300/40 bg-slate-950/75 flex items-center justify-center relative shadow-inner">
                    <Sparkles className="w-7 h-7 text-cyan-300" />
                  </div>
                </div>
                <h2 className="text-sm font-bold text-white">I&apos;m here with you, Jordan.</h2>
                <p className="text-[11px] text-slate-300 max-w-[280px] mt-0.5">
                  Trauma-informed, private support grounded in 12-Step recovery.
                </p>
              </div>
            )}

            {/* HALT Quick-Check Chips */}
            <div className="grid grid-cols-2 gap-1.5">
              {HALT_QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={sending}
                  onClick={() => sendChatMessage(chip.prompt)}
                  className="text-left px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-[11px] font-semibold text-cyan-100 transition disabled:opacity-50 cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="space-y-2.5 pt-1 pb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-medium rounded-br-sm'
                        : 'bg-slate-900/90 border border-white/10 text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    <div>{msg.text}</div>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          Verified Local Sources
                        </p>
                        {msg.sources.slice(0, 4).map((src, idx) => (
                          <a
                            key={`${msg.id}-src-${idx}`}
                            href={src.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-cyan-200 transition"
                          >
                            <span className="inline-flex items-center gap-1.5 truncate">
                              {src.type === 'maps' ? (
                                <MapPin className="w-3 h-3 text-emerald-300 shrink-0" />
                              ) : (
                                <Globe className="w-3 h-3 text-amber-300 shrink-0" />
                              )}
                              <span className="truncate">{src.title}</span>
                            </span>
                            <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/90 border border-white/10 rounded-2xl px-3.5 py-2.5 text-xs text-cyan-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>Thinking with you...</span>
                  </div>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>
          </main>

          {/* Chat Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChatMessage();
            }}
            className="p-3 bg-slate-950/95 border-t border-white/10 flex items-center gap-2 shrink-0 relative z-20"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                speedMode === 'grounded'
                  ? 'Search live Nashville NA/AA meetings or resources...'
                  : 'Ask about cravings, Step work, meetings...'
              }
              className="flex-1 rounded-xl bg-slate-900 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-500 text-slate-950 flex items-center justify-center shadow disabled:opacity-40 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      ) : (
        /* Live Voice Tab (Gemini Live API /live WebSocket) */
        <main className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 flex flex-col items-center justify-between relative z-10">
          <div className="text-center space-y-1.5">
            <h2 className="text-lg font-bold text-white">Live Voice Conversation</h2>
            <p className="text-xs text-slate-300 max-w-[290px]">
              Speak hands-free with your Dry Ground Recovery Coach for grounding, breathing, or talking through urges in real time.
            </p>
          </div>

          {/* Interactive Voice Wave Orb */}
          <div className="my-5 flex flex-col items-center">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full blur-xl transition-all duration-500 ${
                  voiceState === 'live'
                    ? 'bg-gradient-to-tr from-cyan-400/60 via-emerald-400/50 to-indigo-500/50 scale-110 animate-pulse'
                    : voiceState === 'connecting'
                      ? 'bg-cyan-500/35 animate-ping'
                      : 'bg-cyan-500/20'
                }`}
              />
              <button
                type="button"
                onClick={voiceState === 'live' || voiceState === 'connecting' ? stopVoiceSession : startVoiceSession}
                className={`relative w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl transition active:scale-95 ${
                  voiceState === 'live'
                    ? 'bg-gradient-to-b from-emerald-500 to-cyan-600 border-white/60 text-slate-950'
                    : 'bg-slate-900/90 border-cyan-400/50 text-cyan-200 hover:border-cyan-300'
                }`}
              >
                {voiceState === 'live' ? (
                  <>
                    <Volume2 className="w-9 h-9 mb-1" />
                    <span className="text-xs font-extrabold uppercase tracking-wider">End Call</span>
                  </>
                ) : voiceState === 'connecting' ? (
                  <>
                    <Sparkles className="w-8 h-8 mb-1 animate-spin" />
                    <span className="text-xs font-bold">Connecting...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-9 h-9 mb-1" />
                    <span className="text-xs font-extrabold uppercase tracking-wider">Start Voice</span>
                  </>
                )}
              </button>
            </div>

            {voiceState === 'live' && (
              <button
                type="button"
                onClick={() => setMicMuted((m) => !m)}
                className={`mt-4 px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                  micMuted
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                    : 'bg-white/10 border-white/15 text-white'
                }`}
              >
                {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{micMuted ? 'Microphone Muted' : 'Mute Microphone'}</span>
              </button>
            )}

            {voiceError && (
              <p className="mt-3 text-xs text-amber-200 bg-amber-500/15 border border-amber-400/30 rounded-xl px-3 py-2 text-center max-w-[300px]">
                {voiceError}
              </p>
            )}
          </div>

          {/* Live Transcripts */}
          <div className="w-full space-y-2 pb-3">
            {(userTranscript || coachTranscript) && (
              <div className="bg-slate-900/90 border border-cyan-400/30 rounded-2xl p-3 text-xs space-y-1">
                {userTranscript && (
                  <p className="text-slate-300">
                    <span className="font-bold text-cyan-300">You: </span>
                    {userTranscript}
                  </p>
                )}
                {coachTranscript && (
                  <p className="text-white">
                    <span className="font-bold text-emerald-300">Coach: </span>
                    {coachTranscript}
                  </p>
                )}
              </div>
            )}

            {voiceLog.length > 0 && (
              <div className="bg-slate-900/70 border border-white/10 rounded-2xl p-3 space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {voiceLog.map((item) => (
                  <p key={item.id} className="text-[11px] text-slate-200 leading-snug">
                    <span
                      className={
                        item.speaker === 'Coach'
                          ? 'font-bold text-emerald-300'
                          : 'font-bold text-cyan-300'
                      }
                    >
                      {item.speaker}:{' '}
                    </span>
                    {item.text}
                  </p>
                ))}
              </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-[11px] text-slate-300 text-center">
              In immediate crisis? Call <span className="font-bold text-white">988</span> or
              Centerstone Mobile Crisis <span className="font-bold text-white">1-800-681-7444</span>.
            </div>
          </div>
        </main>
      )}

      {/* Box Breathing 4-4-4-4 Interactive Modal */}
      {showBreathModal && (
        <div
          className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-5"
          onClick={() => setShowBreathModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[330px] rounded-3xl bg-[#101826] border border-cyan-400/30 p-5 text-center space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Box Breathing 4-4-4-4
              </span>
              <button
                type="button"
                aria-label="Close breathing exercise"
                onClick={() => setShowBreathModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {(() => {
              const phaseIndex = Math.floor(breathTick / 4);
              const phase = BREATH_PHASES[phaseIndex];
              const count = 4 - (breathTick % 4);
              return (
                <div className="py-4 flex flex-col items-center space-y-3">
                  <div
                    className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-700 bg-slate-900/90 ${phase.ring}`}
                  >
                    <span className="font-mono text-4xl font-bold text-white">{count}</span>
                    <span className={`text-[11px] font-bold mt-1 ${phase.color}`}>
                      {phase.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Follow 4 steady cycles to calm your nervous system and let an urge crest and
                    pass.
                  </p>
                </div>
              );
            })()}
            <button
              type="button"
              onClick={() => setShowBreathModal(false)}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              I Feel Grounded
            </button>
          </div>
        </div>
      )}

      {/* My Sober Anchor Modal */}
      {showAnchorModal && (
        <div
          className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-5"
          onClick={() => setShowAnchorModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[330px] rounded-3xl bg-[#101826] border border-amber-400/35 p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Anchor className="w-3.5 h-3.5" />
                My Sober Anchor
              </span>
              <button
                type="button"
                aria-label="Close sober anchor"
                onClick={() => setShowAnchorModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-3.5 space-y-2">
              <p className="text-xs font-bold text-white">Day 47 Clean • Creekside House</p>
              <p className="text-xs text-slate-300 leading-relaxed italic">
                &ldquo;I am rebuilding trust with my mom in Murfreesboro, showing up clear-headed
                for work, and staying steady one day at a time.&rdquo;
              </p>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-200">
              <li className="px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                1. Call sponsor Jon Boucher before acting on any urge.
              </li>
              <li className="px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                2. Hit the 7:30 PM NA Recovery Together meeting on Thompson Ln.
              </li>
              <li className="px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                3. Remember: urges peak and fade in 15 minutes.
              </li>
            </ul>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAnchorModal(false);
                  navigate('meetings-finder', 'push');
                }}
                className="py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
              >
                Find Meeting
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAnchorModal(false);
                  navigate('steadfast-game', 'push');
                }}
                className="py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/30 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Urge-Surf Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
