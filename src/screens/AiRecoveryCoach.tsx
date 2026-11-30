import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Sparkles,
  Volume2,
  Zap,
  MessageSquare,
} from 'lucide-react';
import { DryGroundLogo, IOSStatusBar } from '../components/ScreenChrome';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

interface CoachMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
}

const QUICK_PROMPTS = [
  { label: 'Plan My Day', prompt: 'Help me build a steady sober daily schedule at Creekside House today.' },
  { label: 'Work the 12 Steps', prompt: 'I am working on Step 4 with my sponsor. How can I approach resentment honestly without getting overwhelmed?' },
  { label: 'Manage Triggers', prompt: 'I am feeling strong urges after work today. Give me a grounded 5-minute action plan right now.' },
  { label: 'Find NA Tonight', prompt: 'What are my options for getting to an NA meeting tonight near 37211 and staying on track for 5 meetings this week?' },
];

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
  const [speedMode, setSpeedMode] = useState<'general' | 'fast'>('general');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 'welcome-coach',
      role: 'model',
      text: "Hey Jordan — I'm your Dry Ground Recovery Coach. Whether you want to plan a steady day, work through a tough trigger, prep for Step 4, or find an NA/AA meeting near 37211 tonight, we can take it one step at a time.",
    },
  ]);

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

        <button
          type="button"
          onClick={() => navigate('meetings-finder', 'push')}
          className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/30 transition"
        >
          Meetings
        </button>
      </header>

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
          {/* Speed selector + Quick crisis line */}
          <div className="px-4 pb-2 flex items-center justify-between gap-2 text-[11px] shrink-0 relative z-20">
            <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => setSpeedMode('general')}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition ${
                  speedMode === 'general'
                    ? 'bg-white/15 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Deep Support
              </button>
              <button
                type="button"
                onClick={() => setSpeedMode('fast')}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition ${
                  speedMode === 'fast'
                    ? 'bg-white/15 text-emerald-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3 h-3" />
                Quick Reply
              </button>
            </div>
            <a
              href="tel:988"
              className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-200 bg-amber-500/15 border border-amber-400/30 px-2 py-1 rounded-lg"
            >
              <PhoneCall className="w-3 h-3" />
              Crisis: 988
            </a>
          </div>

          {/* Chat Thread */}
          <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-2 space-y-3 relative z-10">
            {/* Compact Hero Orb Header when fresh */}
            {messages.length <= 1 && (
              <div className="flex flex-col items-center text-center py-2">
                <div className="w-24 h-24 rounded-full relative flex items-center justify-center mb-2">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-500/40 via-teal-400/30 to-indigo-500/40 blur-md animate-pulse" />
                  <div className="w-20 h-20 rounded-full border border-cyan-300/40 bg-slate-950/70 flex items-center justify-center relative shadow-inner">
                    <Sparkles className="w-8 h-8 text-cyan-300" />
                  </div>
                </div>
                <h2 className="text-base font-bold text-white">Meet Your Recovery Coach</h2>
                <p className="text-xs text-slate-300 max-w-[280px] mt-0.5">
                  Tailored to your goals, cravings, 12-step work, and Nashville resources.
                </p>
              </div>
            )}

            {/* Quick Prompt Chips */}
            <div className="grid grid-cols-2 gap-2">
              {QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  disabled={sending}
                  onClick={() => sendChatMessage(chip.prompt)}
                  className="text-left px-3 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-[11px] font-semibold text-cyan-100 transition disabled:opacity-50"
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
                    {msg.text}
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
              placeholder="Ask about cravings, Step work, meetings..."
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
    </div>
  );
};
