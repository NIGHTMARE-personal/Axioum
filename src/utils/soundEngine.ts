/**
 * Tactile Web Audio sound effects synthesizer inspired by Brilliant's crisp,
 * warm wooden/marimba-like interactive audio feedback. Zero external MP3s.
 */

const SOUND_PREF_KEY = 'axiom_sfx_enabled_v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(SOUND_PREF_KEY);
        if (stored === 'false') {
          this.enabled = false;
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SOUND_PREF_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    volume: number,
    delaySec = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + durationSec
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  /** Crisp tactile pop for switches, bits, choice cards, and chips */
  public playTap(): void {
    this.playTone(540, 390, 0.065, 'triangle', 0.14);
    this.playTone(1080, 760, 0.035, 'sine', 0.05);
  }

  /** Soft glassy glide for carousel left/right card transitions */
  public playSlide(): void {
    this.playTone(340, 520, 0.09, 'sine', 0.09);
    this.playTone(680, 820, 0.06, 'triangle', 0.04, 0.02);
  }

  /** Gentle warm chime when entering AI chat focus mode */
  public playFocus(): void {
    this.playTone(440, 587.33, 0.14, 'sine', 0.09);
    this.playTone(659.25, 880, 0.16, 'sine', 0.05, 0.05);
  }

  /** Joyful bright ascending marimba triad when an answer is Correct */
  public playCorrect(): void {
    this.playTone(523.25, 523.25, 0.16, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.18, 'triangle', 0.14, 0.075);
    this.playTone(783.99, 783.99, 0.28, 'sine', 0.15, 0.15);
    this.playTone(1046.5, 1046.5, 0.24, 'sine', 0.07, 0.15);
  }

  /** Gentle low wooden thud when an answer needs another try */
  public playIncorrect(): void {
    this.playTone(235, 175, 0.13, 'triangle', 0.14, 0);
    this.playTone(185, 138, 0.16, 'sine', 0.12, 0.09);
  }

  /** Celebratory major arpeggio on completing a full lesson */
  public playComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.3, 'triangle', 0.13, idx * 0.085);
      this.playTone(n * 2, n * 2, 0.22, 'sine', 0.04, idx * 0.085);
    });
  }

  /** Expressive playful chirp when poking or interacting with the 3D mascot */
  public playMascotChirp(): void {
    this.playTone(480, 860, 0.11, 'sine', 0.11, 0);
    this.playTone(690, 1120, 0.12, 'triangle', 0.09, 0.07);
  }
}

export const soundEngine = new SoundEngine();
