/**
 * Dry Ground Recovery — Real Browser Sound & Guided Audio Engine
 * Uses Web Audio API for warm meditation soundscapes & UI feedback chimes
 * and Web Speech API (speechSynthesis) for audible spoken recovery sessions.
 */

export type AmbientMood = 'calm' | 'warm' | 'sunrise';

class DryGroundAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private lfoNode: OscillatorNode | null = null;
  private isAmbientRunning = false;
  private volume = 0.45;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume * 0.16,
        this.ctx.currentTime,
        0.08
      );
    }
    if (muted) {
      this.stopSpeech();
    }
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.min(1, Math.max(0, nextVol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.16,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public startAmbient(variant: AmbientMood = 'calm'): void {
    this.stopAmbient();
    if (this.muted) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.002, this.volume * 0.14),
      ctx.currentTime + 1.2
    );

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.connect(master);
    master.connect(ctx.destination);

    // Gentle open-fifth harmonic chord (warm, soothing, zero harshness)
    const freqs =
      variant === 'sunrise'
        ? [174.61, 261.63, 329.63] // F3 - C4 - E4
        : variant === 'warm'
          ? [146.83, 220.0, 293.66] // D3 - A3 - D4
          : [130.81, 196.0, 261.63]; // C3 - G3 - C4

    const oscs: OscillatorNode[] = [];
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], ctx.currentTime);
      oscGain.gain.setValueAtTime(i === 0 ? 0.55 : 0.25, ctx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      oscs.push(osc);
    }

    // Slow breathing LFO modulating filter cutoff (4-second breath wave)
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.masterGain = master;
    this.oscNodes = oscs;
    this.lfoNode = lfo;
    this.isAmbientRunning = true;
  }

  public stopAmbient(): void {
    if (!this.isAmbientRunning) return;
    const ctx = this.ctx;
    try {
      if (this.masterGain && ctx) {
        this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      }
      setTimeout(() => {
        for (const osc of this.oscNodes) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // ignore
          }
        }
        if (this.lfoNode) {
          try {
            this.lfoNode.stop();
            this.lfoNode.disconnect();
          } catch {
            // ignore
          }
        }
        this.oscNodes = [];
        this.lfoNode = null;
      }, 220);
    } catch {
      // ignore
    }
    this.isAmbientRunning = false;
  }

  public speakScript(text: string, onEnd?: () => void): boolean {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 0.98;
      utterance.volume = Math.min(1, Math.max(0.1, this.volume));
      if (onEnd) {
        utterance.onend = onEnd;
      }
      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public stopAll(): void {
    this.stopAmbient();
    this.stopSpeech();
  }

  public playChime(kind: 'success' | 'payment' | 'alert' | 'breath' | 'tap' = 'success'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes =
      kind === 'payment'
        ? [523.25, 659.25, 783.99] // C5-E5-G5 warm receipt chime
        : kind === 'alert'
          ? [440, 392]
          : kind === 'breath'
            ? [329.63, 493.88]
            : kind === 'tap'
              ? [520]
              : [440, 554.37];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.08 * this.volume + 0.01, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.35);
    });
  }
}

export const dryGroundAudio = new DryGroundAudioEngine();
