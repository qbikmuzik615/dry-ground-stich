import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SoundSynth } from '../game/soundSynth';
import {
  buildHudSnapshot,
  createInitialSim,
  MILESTONES,
  stepSim,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type GamePhase,
  type HudSnapshot,
  type InputState,
  type SteadfastSim,
} from '../game/steadfastEngine';
import { renderSteadfastScene } from '../game/steadfastRenderer';

const TITLE_BACKDROP_SRC = '/src/assets/images/steadfast_harbor_backdrop_1796034975912.jpg';

function toBodyDataState(phase: GamePhase): string {
  switch (phase) {
    case 'TITLE_MENU':
      return 'title';
    case 'PLAYING':
      return 'playing';
    case 'PAUSED':
      return 'paused';
    case 'GAME_OVER':
    case 'VICTORY':
      return 'gameover';
  }
}

const AnchorSocketIcon: React.FC<{ state: 'full' | 'cracked' | 'empty' }> = ({ state }) => (
  <svg
    viewBox="0 0 24 24"
    className="w-6 h-6 shrink-0"
    aria-hidden="true"
  >
    {/* Dark outer silhouette */}
    <circle
      cx="12"
      cy="12"
      r="10.5"
      fill={state === 'empty' ? 'rgba(6, 18, 26, 0.72)' : 'rgba(18, 28, 36, 0.92)'}
      stroke={
        state === 'full'
          ? '#d9a54c'
          : state === 'cracked'
            ? '#f97316'
            : 'rgba(148, 163, 184, 0.38)'
      }
      strokeWidth="1.6"
    />
    {/* Anchor symbol */}
    <path
      d="M12 5.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Zm0 3.2v8.8m-4.8-3.8c.5 2.4 2.3 3.8 4.8 3.8s4.3-1.4 4.8-3.8m-7.4-2.1h5.2"
      fill="none"
      stroke={
        state === 'full'
          ? '#fde68a'
          : state === 'cracked'
            ? '#fdba74'
            : 'rgba(148, 163, 184, 0.32)'
      }
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {state === 'full' && (
      <circle cx="12" cy="7.1" r="0.8" fill="#ffffff" />
    )}
    {state === 'cracked' && (
      <path
        d="M8.5 7.5 11.2 11 9.8 13.5 14.8 16.5"
        fill="none"
        stroke="#ef4444"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    )}
  </svg>
);

export const SteadfastGame: React.FC = () => {
  const { goBack, gameScores, recordGameScore } = useApp();
  const { user } = useAuth();

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseFillRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const simRef = useRef<SteadfastSim>(createInitialSim('TITLE_MENU'));
  const synthRef = useRef<SoundSynth>(new SoundSynth());
  const keysHeldRef = useRef<Set<string>>(new Set());
  const pulseQueuedRef = useRef<boolean>(false);
  const pointerRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: WORLD_WIDTH * 0.24,
    y: WORLD_HEIGHT * 0.5,
  });
  const savedCurrentRunRef = useRef<boolean>(false);
  const recordGameScoreRef = useRef(recordGameScore);
  recordGameScoreRef.current = recordGameScore;

  const [hud, setHud] = useState<HudSnapshot>(() => buildHudSnapshot(simRef.current));
  const [muted, setMuted] = useState(false);

  const personalBest = gameScores.reduce(
    (max, item) => Math.max(max, item.score),
    0
  );

  const syncBodyState = useCallback((phase: GamePhase) => {
    document.body.dataset.state = toBodyDataState(phase);
  }, []);

  const clearInputs = useCallback(() => {
    keysHeldRef.current.clear();
    pulseQueuedRef.current = false;
    pointerRef.current.active = false;
  }, []);

  const startFreshRun = useCallback(() => {
    synthRef.current.unlock();
    clearInputs();
    savedCurrentRunRef.current = false;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const fresh = createInitialSim('PLAYING');
    simRef.current = fresh;
    syncBodyState('PLAYING');
    setHud(buildHudSnapshot(fresh));
    canvasRef.current?.focus();
  }, [clearInputs, syncBodyState]);

  const togglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase === 'PLAYING') {
      clearInputs();
      sim.phase = 'PAUSED';
      syncBodyState('PAUSED');
      setHud(buildHudSnapshot(sim));
    } else if (sim.phase === 'PAUSED') {
      clearInputs();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      sim.phase = 'PLAYING';
      syncBodyState('PLAYING');
      setHud(buildHudSnapshot(sim));
      canvasRef.current?.focus();
    }
  }, [clearInputs, syncBodyState]);

  const returnToTitle = useCallback(() => {
    clearInputs();
    const fresh = createInitialSim('TITLE_MENU');
    simRef.current = fresh;
    syncBodyState('TITLE_MENU');
    setHud(buildHudSnapshot(fresh));
  }, [clearInputs, syncBodyState]);

  const toggleMute = useCallback(() => {
    const nextMuted = synthRef.current.toggleMute();
    setMuted(nextMuted);
  }, []);

  const exitToPortal = useCallback(() => {
    clearInputs();
    delete document.body.dataset.state;
    goBack('approach-1-home');
  }, [clearInputs, goBack]);

  // Honor ?autostart=1 on mount + clean up document.body.dataset.state on unmount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startFreshRun();
    } else {
      syncBodyState('TITLE_MENU');
    }
    return () => {
      delete document.body.dataset.state;
    };
  }, [startFreshRun, syncBodyState]);

  // Unified keyboard + blur/visibility listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const phase = simRef.current.phase;

      if (phase === 'TITLE_MENU') {
        if (code === 'Enter' || code === 'Space') {
          e.preventDefault();
          startFreshRun();
        }
        return;
      }

      if (code === 'KeyM') {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (phase === 'PLAYING' || phase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
        return;
      }

      if (code === 'KeyR' && (phase === 'PLAYING' || phase === 'PAUSED' || phase === 'GAME_OVER' || phase === 'VICTORY')) {
        e.preventDefault();
        startFreshRun();
        return;
      }

      if ((phase === 'GAME_OVER' || phase === 'VICTORY') && (code === 'Enter' || code === 'Space')) {
        e.preventDefault();
        startFreshRun();
        return;
      }

      if (phase === 'PLAYING') {
        if (
          code === 'ArrowUp' ||
          code === 'ArrowDown' ||
          code === 'ArrowLeft' ||
          code === 'ArrowRight' ||
          code === 'Space'
        ) {
          e.preventDefault();
        }
        if (code === 'Space' && !e.repeat) {
          pulseQueuedRef.current = true;
        }
        keysHeldRef.current.add(code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current.delete(e.code);
    };

    const onBlurOrHidden = () => {
      clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlurOrHidden);
    document.addEventListener('visibilitychange', onBlurOrHidden);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlurOrHidden);
      document.removeEventListener('visibilitychange', onBlurOrHidden);
    };
  }, [clearInputs, startFreshRun, toggleMute, togglePause]);

  // Isolated 60fps Canvas loop + ResizeObserver (never tears down on HUD updates)
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssW = Math.max(320, wrap.clientWidth);
    let cssH = Math.max(240, wrap.clientHeight);

    const resizeCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(320, Math.round(rect.width));
      cssH = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (simRef.current.phase !== 'TITLE_MENU') {
        renderSteadfastScene(ctx, simRef.current, cssW, cssH);
      }
    };

    resizeCanvas();
    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccumulator = 0;
    let lastScoreInt = -1;
    let lastAnchors = -1;
    let lastPhase: GamePhase = simRef.current.phase;
    let lastPulseReady = true;
    let renderedFrozenPhase: GamePhase | null = null;

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const sim = simRef.current;

      if (sim.phase === 'PLAYING') {
        renderedFrozenPhase = null;
        const keys = keysHeldRef.current;
        const input: InputState = {
          up: keys.has('KeyW') || keys.has('ArrowUp'),
          down: keys.has('KeyS') || keys.has('ArrowDown'),
          left: keys.has('KeyA') || keys.has('ArrowLeft'),
          right: keys.has('KeyD') || keys.has('ArrowRight'),
          pulseJustPressed: pulseQueuedRef.current,
          pointerActive: pointerRef.current.active,
          pointerX: pointerRef.current.x,
          pointerY: pointerRef.current.y,
        };
        pulseQueuedRef.current = false;

        const events = stepSim(sim, rawDt, input);

        // Synchronized procedural Web Audio triggers
        if (events.pickedLantern) synthRef.current.playPickup(sim.streak);
        if (events.pickedBeacon) synthRef.current.playBeaconHeal();
        if (events.pulseFired) synthRef.current.playBreathPulse();
        if (events.hazardTelegraphed) synthRef.current.playTelegraphCue();
        if (events.hazardBroken) synthRef.current.playHazardBreak();
        if (events.playerHit) synthRef.current.playImpact();
        if (events.milestoneReached !== null) synthRef.current.playMilestone();

        if (events.phaseChanged === 'VICTORY') {
          synthRef.current.playMilestone();
          syncBodyState('VICTORY');
        } else if (events.phaseChanged === 'GAME_OVER') {
          synthRef.current.playDefeat();
          syncBodyState('GAME_OVER');
        }

        // Persist run once when ending
        if (
          (events.phaseChanged === 'VICTORY' || events.phaseChanged === 'GAME_OVER') &&
          sim.runSummary &&
          !savedCurrentRunRef.current
        ) {
          savedCurrentRunRef.current = true;
          recordGameScoreRef.current({
            score: sim.runSummary.score,
            lanterns: sim.runSummary.lanterns,
            hazardsCalmed: sim.runSummary.hazardsCalmed,
            milestoneLabel: sim.runSummary.milestoneLabel,
            outcome: sim.runSummary.outcome,
          });
        }

        // Direct DOM ref updates for 60Hz meters (zero React reconciliation overhead)
        const pulseRatio =
          sim.pulse.maxCooldown > 0
            ? Math.max(0, Math.min(1, 1 - sim.pulse.cooldown / sim.pulse.maxCooldown))
            : 1;
        if (pulseFillRef.current) {
          pulseFillRef.current.style.transform = `scaleX(${pulseRatio.toFixed(3)})`;
        }
        if (progressFillRef.current) {
          const prog = Math.max(0, Math.min(1, sim.distance / 4800));
          progressFillRef.current.style.transform = `scaleX(${prog.toFixed(3)})`;
        }

        renderSteadfastScene(ctx, sim, cssW, cssH);
      } else if (sim.phase !== 'TITLE_MENU' && renderedFrozenPhase !== sim.phase) {
        renderedFrozenPhase = sim.phase;
        renderSteadfastScene(ctx, sim, cssW, cssH);
      }

      // Throttled / discrete React HUD snapshot sync
      hudSyncAccumulator += Math.min(rawDt, 0.05);
      const scoreInt = Math.round(sim.score);
      const pulseReady = sim.pulse.cooldown <= 0.01;
      const importantChanged =
        sim.phase !== lastPhase ||
        sim.player.anchors !== lastAnchors ||
        pulseReady !== lastPulseReady ||
        (hudSyncAccumulator >= 0.12 && scoreInt !== lastScoreInt);

      if (importantChanged) {
        hudSyncAccumulator = 0;
        lastScoreInt = scoreInt;
        lastAnchors = sim.player.anchors;
        lastPhase = sim.phase;
        lastPulseReady = pulseReady;
        setHud(buildHudSnapshot(sim));
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [syncBodyState]);

  const screenToWorld = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: WORLD_WIDTH * 0.24, y: WORLD_HEIGHT * 0.5 };
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    return {
      x: Math.max(58, Math.min(WORLD_WIDTH - 90, nx * WORLD_WIDTH)),
      y: Math.max(66, Math.min(WORLD_HEIGHT - 66, ny * WORLD_HEIGHT)),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (simRef.current.phase !== 'PLAYING') return;
    synthRef.current.unlock();
    const pos = screenToWorld(e.clientX, e.clientY);
    pointerRef.current = { active: true, x: pos.x, y: pos.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerRef.current.active || simRef.current.phase !== 'PLAYING') return;
    const pos = screenToWorld(e.clientX, e.clientY);
    pointerRef.current.x = pos.x;
    pointerRef.current.y = pos.y;
  };

  const handlePointerUp = () => {
    pointerRef.current.active = false;
  };

  const statusToneLabel =
    hud.anchors >= 3 ? 'STEADY' : hud.anchors === 2 ? 'GUARDED' : 'CRITICAL';
  const displayedBest = Math.max(personalBest, hud.runSummary?.score ?? hud.score);

  return (
    <div
      className="fixed inset-0 z-40 w-screen h-dvh overflow-hidden select-none bg-[#05121a] text-[#f5efe2]"
      data-testid="steadfast-game-shell"
    >
      {/* Isolated Live Canvas Container (sibling outside HUD/Modals) */}
      <div ref={canvasWrapRef} className="absolute inset-0 w-full h-full">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          data-testid="steadfast-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block w-full h-full outline-none touch-none"
        />
      </div>

      {/* ===================================================================== */}
      {/* TITLE SCREEN — Illustrated Key Art + Asymmetric Left Negative-Space   */}
      {/* ===================================================================== */}
      {hud.phase === 'TITLE_MENU' && (
        <div
          className="absolute inset-0 z-20 flex flex-col justify-between bg-[#05121a]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 48%, rgba(217, 154, 62, 0.24), rgba(5, 18, 26, 0.98) 65%)',
          }}
        >
          {/* Full-bleed generated painterly river harbor key art */}
          <img
            src={TITLE_BACKDROP_SRC}
            alt="Twilight Tennessee river channel leading toward warm amber Dry Ground Harbor lanterns"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right"
          />

          {/* Measured left-side dark scrim strictly preserving right-side skiff & harbor */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(4,14,22,0.88) 0%, rgba(4,14,22,0.68) 38%, rgba(4,14,22,0.12) 72%, rgba(4,14,22,0.22) 100%)',
            }}
          />

          {/* Top safe bar: subtle Return button only */}
          <div className="relative z-10 flex items-center justify-between px-6 pt-5 sm:px-10 sm:pt-7">
            <button
              type="button"
              onClick={exitToPortal}
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#cbd5e1] hover:text-[#fde68a] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Return to Dry Ground
            </button>

            {personalBest > 0 && (
              <div className="text-right">
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#d9a54c]">
                  Personal Best
                </span>
                <span className="font-mono text-xl font-bold tabular-nums text-[#fef3c7]">
                  {Math.round(personalBest).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          {/* Left-third Hero Title Lockup & Start CTA */}
          <div className="relative z-10 flex-1 flex items-center px-6 sm:px-12 lg:px-16">
            <div className="max-w-[440px] space-y-6">
              {/* Bespoke Inline SVG Title Lockup */}
              <svg
                viewBox="0 0 430 164"
                className="w-full max-w-[400px] h-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
                role="img"
                aria-label="Steadfast Harbor"
              >
                {/* Brass Compass & Lantern Crest */}
                <g transform="translate(26, 28)">
                  <circle cx="0" cy="0" r="21" fill="#091a26" stroke="#d9a54c" strokeWidth="2" />
                  <circle cx="0" cy="0" r="15" fill="none" stroke="rgba(253,230,138,0.35)" strokeWidth="1" />
                  <path
                    d="M0 -11 L3.5 -3.5 L11 0 L3.5 3.5 L0 11 L-3.5 3.5 L-11 0 L-3.5 -3.5 Z"
                    fill="#f59e0b"
                    stroke="#fef3c7"
                    strokeWidth="0.9"
                  />
                  <circle cx="0" cy="0" r="2.4" fill="#091a26" />
                </g>

                {/* Engraved Decorative Brass Rule */}
                <line x1="60" y1="28" x2="224" y2="28" stroke="#d9a54c" strokeWidth="1.5" strokeOpacity="0.8" />
                <text
                  x="62"
                  y="21"
                  fill="#fde68a"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="3.4"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  DRY GROUND CROSSING
                </text>

                {/* Display Title Lettering */}
                <text
                  x="4"
                  y="98"
                  fill="#fef8eb"
                  stroke="#05121a"
                  strokeWidth="6"
                  paintOrder="stroke fill"
                  fontSize="54"
                  fontWeight="800"
                  letterSpacing="3"
                  fontFamily="Georgia, Cambria, serif"
                >
                  STEADFAST
                </text>
                <text
                  x="8"
                  y="142"
                  fill="#e6b662"
                  stroke="#05121a"
                  strokeWidth="5"
                  paintOrder="stroke fill"
                  fontSize="31"
                  fontWeight="700"
                  letterSpacing="9.5"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  HARBOR
                </text>
              </svg>

              {/* Action Row (<= 3 menu controls) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  data-start="true"
                  onClick={startFreshRun}
                  className="px-7 py-3.5 rounded-lg bg-[#d99432] hover:bg-[#eab054] active:translate-y-[1px] text-[#081620] text-sm font-extrabold uppercase tracking-[0.14em] border border-[#fde68a]/70 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-colors cursor-pointer"
                >
                  Start Crossing
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="px-4 py-3.5 rounded-lg bg-[#0a1e2c]/90 hover:bg-[#112c3f] text-[#e2e8f0] text-xs font-bold uppercase tracking-[0.12em] border border-[#d9a54c]/40 transition-colors cursor-pointer"
                >
                  {muted ? 'Audio: Off' : 'Audio: On'}
                </button>
              </div>
            </div>
          </div>

          {/* Flat borderless single-line control hint in bottom safe margin */}
          <div className="relative z-10 px-6 pb-5 sm:px-12 sm:pb-6 flex items-center justify-between gap-4 text-[12px] font-medium tracking-wide text-[#cbd5e1]/90">
            <p className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
              WASD / Arrows or Drag Steer · Space Breath Pulse · Esc Pause · M Mute
            </p>
            <span className="hidden sm:inline text-[#d9a54c] font-semibold">
              {user ? 'Cloud Best Synced' : 'Local Best Ready'}
            </span>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ACTIVE PLAYING HUD — World-Matched, Zero Backdrop-Blur, >= 85% Clear  */}
      {/* ===================================================================== */}
      {hud.phase !== 'TITLE_MENU' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-5">
          {/* Top Perimeter Row: Left Vitality & Breath Pulse | Center Milestone | Right Score & Utilities */}
          <div className="flex items-start justify-between gap-3">
            {/* Top-Left Cluster: Anchor Integrity + Breath Pulse */}
            <div
              className="px-3.5 py-2.5 rounded-lg border border-[#d9a54c]/40 space-y-2"
              style={{
                backgroundColor: 'rgba(7, 22, 31, 0.82)',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.42)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5" aria-label={`Anchor integrity ${hud.anchors} of ${hud.maxAnchors}`}>
                  {Array.from({ length: hud.maxAnchors }).map((_, idx) => {
                    const isFull = idx < hud.anchors;
                    const isCracked = !isFull && idx === hud.anchors && hud.anchors < hud.maxAnchors;
                    return (
                      <AnchorSocketIcon
                        key={idx}
                        state={isFull ? 'full' : isCracked ? 'cracked' : 'empty'}
                      />
                    );
                  })}
                </div>
                <div className="leading-none">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-[#d9a54c]">
                    ANCHOR {hud.anchors}/{hud.maxAnchors}
                  </span>
                  <span
                    className={`text-[11px] font-extrabold tracking-wider ${
                      hud.anchors >= 3
                        ? 'text-[#fde68a]'
                        : hud.anchors === 2
                          ? 'text-[#fdba74]'
                          : 'text-[#fca5a5]'
                    }`}
                  >
                    {statusToneLabel}
                  </span>
                </div>
              </div>

              {/* Breath Pulse Cooldown Bar (60Hz mutated via ref) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.12em]">
                  <span className={hud.pulseReady ? 'text-[#7dd3fc]' : 'text-[#94a3b8]'}>
                    Breath Pulse [Space]
                  </span>
                  <span className={hud.pulseReady ? 'text-[#fef08a]' : 'text-[#94a3b8]'}>
                    {hud.pulseReady ? 'READY' : 'RECOVERING'}
                  </span>
                </div>
                <div className="w-40 h-2 rounded-sm bg-[#041018] border border-[#38bdf8]/35 overflow-hidden">
                  <div
                    ref={pulseFillRef}
                    className="h-full w-full origin-left bg-[#38bdf8]"
                    style={{ transform: `scaleX(${hud.pulseCooldownRatio})` }}
                  />
                </div>
              </div>
            </div>

            {/* Top-Center: Compact Channel Crossing Progress Strip */}
            <div
              className="hidden sm:flex flex-col items-center px-4 py-2 rounded-lg border border-[#d9a54c]/35 min-w-[230px]"
              style={{
                backgroundColor: 'rgba(7, 22, 31, 0.78)',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.36)',
              }}
            >
              <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5">
                <span className="text-[#d9a54c]">{hud.milestoneLabel}</span>
                <span className="font-mono tabular-nums text-[#e2e8f0]">
                  {Math.round(hud.progressRatio * 100)}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-sm bg-[#041018] border border-[#d9a54c]/30 overflow-hidden">
                <div
                  ref={progressFillRef}
                  className="h-full w-full origin-left bg-[#f59e0b]"
                  style={{ transform: `scaleX(${hud.progressRatio})` }}
                />
              </div>
            </div>

            {/* Top-Right Cluster: Hero Score + Compact SVG Utility Buttons */}
            <div className="flex items-start gap-2.5">
              <div
                className="px-3.5 py-2 rounded-lg border border-[#d9a54c]/40 text-right"
                style={{
                  backgroundColor: 'rgba(7, 22, 31, 0.82)',
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.42)',
                }}
              >
                <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[#d9a54c]">
                  SCORE {hud.streak > 1 ? `· x${hud.streak}` : ''}
                </span>
                <span
                  data-testid="hud-score"
                  className="block font-mono text-2xl sm:text-3xl font-extrabold leading-none tabular-nums text-[#fef8eb]"
                  style={{ textShadow: '0 2px 6px rgba(0,0,0,0.85)' }}
                >
                  {Math.round(hud.score).toLocaleString()}
                </span>
              </div>

              {/* Utility Icon Buttons (pointer-events: auto, tabIndex=-1, blur on click) */}
              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
                  title="Mute [M]"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    toggleMute();
                  }}
                  className="w-10 h-10 rounded-lg border border-[#d9a54c]/40 flex items-center justify-center text-[#fef3c7] hover:border-[#fde68a] transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(7, 22, 31, 0.86)' }}
                >
                  {muted ? (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Pause crossing (P)"
                  title="Pause [P]"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    togglePause();
                  }}
                  className="w-10 h-10 rounded-lg border border-[#d9a54c]/40 flex items-center justify-center text-[#fef3c7] hover:border-[#fde68a] transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(7, 22, 31, 0.86)' }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                    <rect x="6" y="5" width="4" height="14" rx="1" />
                    <rect x="14" y="5" width="4" height="14" rx="1" />
                  </svg>
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Restart crossing (R)"
                  title="Restart [R]"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    startFreshRun();
                  }}
                  className="w-10 h-10 rounded-lg border border-[#d9a54c]/40 flex items-center justify-center text-[#fef3c7] hover:border-[#fde68a] transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(7, 22, 31, 0.86)' }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Transient Milestone Banner */}
          {hud.bannerText && hud.phase === 'PLAYING' && (
            <div className="flex justify-center">
              <div
                className="px-5 py-2 rounded-lg border border-[#fde68a]/55 text-xs font-extrabold uppercase tracking-[0.2em] text-[#fef3c7]"
                style={{
                  backgroundColor: 'rgba(11, 31, 43, 0.88)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                }}
              >
                {hud.bannerText}
              </div>
            </div>
          )}

          {/* Bottom-Right Mobile Breath Pulse Trigger Button (for touch play) */}
          <div className="flex items-end justify-between">
            <div className="text-[11px] font-semibold tracking-wide text-[#cbd5e1]/80 hidden sm:block">
              Lanterns {hud.lanterns} · Squalls Calmed {hud.hazardsCalmed}
            </div>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                if (simRef.current.phase === 'PLAYING') {
                  pulseQueuedRef.current = true;
                }
              }}
              className={`pointer-events-auto sm:hidden px-4 py-2.5 rounded-lg text-xs font-extrabold uppercase tracking-wider border cursor-pointer ${
                hud.pulseReady
                  ? 'bg-[#0284c7] border-[#bae6fd] text-white'
                  : 'bg-[#0b1f2b] border-[#334155] text-[#94a3b8]'
              }`}
            >
              {hud.pulseReady ? 'Breath Pulse' : 'Recharging'}
            </button>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PAUSE MODAL — Single Focused World-Matched Card                       */}
      {/* ===================================================================== */}
      {hud.phase === 'PAUSED' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-5"
          style={{ backgroundColor: 'rgba(4, 13, 20, 0.72)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Game Paused"
        >
          <div
            className="w-full max-w-[380px] rounded-xl border border-[#d9a54c]/55 p-6 space-y-5 text-center"
            style={{
              backgroundColor: '#091b27',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
            }}
          >
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#d9a54c]">
                Crossing Paused
              </p>
              <h2 className="text-2xl font-extrabold tracking-wide text-[#fef8eb]" style={{ fontFamily: 'Georgia, serif' }}>
                Catch Your Breath
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/25 p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">Score</span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#fef3c7]">
                  {Math.round(hud.score).toLocaleString()}
                </span>
              </div>
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/25 p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">Lanterns</span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#fde68a]">
                  {hud.lanterns}
                </span>
              </div>
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/25 p-2.5">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">Progress</span>
                <span className="font-mono text-lg font-bold tabular-nums text-[#7dd3fc]">
                  {Math.round(hud.progressRatio * 100)}%
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={togglePause}
                className="w-full py-3 rounded-lg bg-[#d99432] hover:bg-[#eab054] text-[#081620] text-xs font-extrabold uppercase tracking-[0.16em] cursor-pointer"
              >
                Resume Crossing
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={startFreshRun}
                  className="py-2.5 rounded-lg bg-[#10293a] hover:bg-[#16364b] text-[#f1f5f9] text-xs font-bold uppercase tracking-wider border border-[#d9a54c]/30 cursor-pointer"
                >
                  Restart
                </button>
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="py-2.5 rounded-lg bg-[#10293a] hover:bg-[#16364b] text-[#f1f5f9] text-xs font-bold uppercase tracking-wider border border-[#d9a54c]/30 cursor-pointer"
                >
                  Title Screen
                </button>
              </div>
              <button
                type="button"
                onClick={exitToPortal}
                className="w-full py-2 text-xs font-semibold text-[#94a3b8] hover:text-[#fde68a] transition-colors cursor-pointer"
              >
                Exit to Dry Ground Portal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VICTORY / GAME OVER MODAL — Frozen Run Snapshot + Firestore Sync      */}
      {/* ===================================================================== */}
      {(hud.phase === 'VICTORY' || hud.phase === 'GAME_OVER') && hud.runSummary && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-5"
          style={{ backgroundColor: 'rgba(4, 13, 20, 0.76)' }}
          role="dialog"
          aria-modal="true"
          aria-label={hud.phase === 'VICTORY' ? 'Harbor Reached' : 'Crossing Interrupted'}
        >
          <div
            className="w-full max-w-[420px] rounded-xl border border-[#d9a54c]/60 p-6 space-y-5 text-center"
            style={{
              backgroundColor: '#091b27',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.72)',
            }}
          >
            <div className="space-y-1.5">
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.22em] ${
                  hud.phase === 'VICTORY' ? 'text-[#6ee7b7]' : 'text-[#fdba74]'
                }`}
              >
                {hud.phase === 'VICTORY' ? 'Dry Ground Reached' : 'Storm Surge Passed'}
              </p>
              <h2
                className="text-3xl font-extrabold tracking-wide text-[#fef8eb]"
                style={{ fontFamily: 'Georgia, serif' }}
              >
                {hud.phase === 'VICTORY' ? 'Steadfast Arrival' : 'Reset Your Anchor'}
              </h2>
              <p className="text-xs text-[#cbd5e1]">
                {hud.phase === 'VICTORY'
                  ? `You guided the lantern skiff cleanly through all ${MILESTONES.length - 1} milestones in ${hud.runSummary.elapsedSeconds}s.`
                  : `Reached ${hud.runSummary.milestoneLabel} · Calmed ${hud.runSummary.hazardsCalmed} squalls along the channel.`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/30 p-3">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  Score
                </span>
                <span className="font-mono text-xl font-extrabold tabular-nums text-[#fef3c7]">
                  {hud.runSummary.score.toLocaleString()}
                </span>
              </div>
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/30 p-3">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  Best
                </span>
                <span className="font-mono text-xl font-extrabold tabular-nums text-[#fde68a]">
                  {displayedBest.toLocaleString()}
                </span>
              </div>
              <div className="rounded-lg bg-[#05121a] border border-[#d9a54c]/30 p-3">
                <span className="block text-[9px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  {hud.phase === 'VICTORY' ? 'Anchors' : 'Lanterns'}
                </span>
                <span className="font-mono text-xl font-extrabold tabular-nums text-[#7dd3fc]">
                  {hud.phase === 'VICTORY'
                    ? `${hud.runSummary.anchorsRemaining}/3`
                    : hud.runSummary.lanterns}
                </span>
              </div>
            </div>

            <p className="text-[11px] font-medium text-[#94a3b8]">
              {user
                ? 'Run recorded to your private Dry Ground cloud profile.'
                : 'Personal best saved locally on this device.'}
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                data-start="true"
                onClick={startFreshRun}
                className="w-full py-3.5 rounded-lg bg-[#d99432] hover:bg-[#eab054] text-[#081620] text-xs font-extrabold uppercase tracking-[0.16em] cursor-pointer"
              >
                {hud.phase === 'VICTORY' ? 'Play Again' : 'Try Again'}
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="py-2.5 rounded-lg bg-[#10293a] hover:bg-[#16364b] text-[#f1f5f9] text-xs font-bold uppercase tracking-wider border border-[#d9a54c]/30 cursor-pointer"
                >
                  Title Screen
                </button>
                <button
                  type="button"
                  onClick={exitToPortal}
                  className="py-2.5 rounded-lg bg-[#10293a] hover:bg-[#16364b] text-[#f1f5f9] text-xs font-bold uppercase tracking-wider border border-[#d9a54c]/30 cursor-pointer"
                >
                  Back to Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
