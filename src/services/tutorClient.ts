import { COURSES } from '../data/curriculum';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  followUpChips?: string[];
  recommendedLessonId?: string;
  recommendedCourseId?: string;
}

export interface TutorReplyPayload {
  reply: string;
  followUpChips: string[];
  recommendedLessonId: string;
  recommendedCourseId: string;
}

export interface LessonTutorContext {
  courseTitle: string;
  lessonTitle: string;
  stepTitle: string;
  stepPrompt: string;
  stepHint: string;
}

export async function requestTutorReply(
  messages: Array<{ role: 'user' | 'assistant'; text: string }>,
  activeCourseTitle: string,
  lessonContext?: LessonTutorContext
): Promise<TutorReplyPayload> {
  const catalog = COURSES.map((c) => ({
    courseId: c.id,
    courseTitle: c.title,
    subject: c.subject,
    lessons: c.lessons.map((l) => ({ id: l.id, title: l.title })),
  }));

  const res = await fetch('/api/tutor/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages,
      activeCourseTitle,
      catalog,
      ...(lessonContext ? { lessonContext } : {}),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Partial<TutorReplyPayload> & {
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || `Tutor request failed (${res.status})`);
  }

  return {
    reply: data.reply ?? 'Let us explore that together.',
    followUpChips: Array.isArray(data.followUpChips) ? data.followUpChips : [],
    recommendedLessonId: data.recommendedLessonId ?? '',
    recommendedCourseId: data.recommendedCourseId ?? '',
  };
}

/**
 * Natural Voice Controller: fetches Gemini 3.8 TTS WAV audio from /api/tutor/tts,
 * plays it through Web Audio API + AnalyserNode, and reports real-time speech
 * amplitude (0..1) so the 3D mascot lip-syncs and animates in time with the voice.
 */
class NaturalVoicePlayer {
  private audioCtx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private rafId = 0;
  private requestSeq = 0;
  private levelCallback: ((level: number, speaking: boolean) => void) | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.audioCtx) {
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public stop(): void {
    this.requestSeq += 1;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.activeSource) {
      try {
        this.activeSource.onended = null;
        this.activeSource.stop();
        this.activeSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeSource = null;
    }
    if (this.levelCallback) {
      this.levelCallback(0, false);
    }
  }

  public async speak(
    text: string,
    onAmplitude?: (level: number, speaking: boolean) => void,
    voiceName: 'Kore' | 'Puck' | 'Zephyr' = 'Kore'
  ): Promise<void> {
    this.stop();
    const mySeq = this.requestSeq;
    this.levelCallback = onAmplitude ?? null;

    const clean = text.trim();
    if (!clean) return;

    const res = await fetch('/api/tutor/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean, voiceName }),
    });

    if (mySeq !== this.requestSeq) return;

    const data = (await res.json().catch(() => ({}))) as {
      audioBase64?: string;
      error?: string;
    };

    if (!res.ok || !data.audioBase64) {
      throw new Error(data.error || `Voice synthesis failed (${res.status})`);
    }

    const ctx = this.ensureContext();
    if (!ctx || mySeq !== this.requestSeq) return;

    // Decode base64 WAV directly into AudioBuffer
    const binaryStr = atob(data.audioBase64);
    const bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i += 1) {
      bytes[i] = binaryStr.charCodeAt(i);
    }

    const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
    if (mySeq !== this.requestSeq) return;

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.65;

    source.connect(analyser);
    analyser.connect(ctx.destination);

    this.activeSource = source;
    this.analyser = analyser;

    const dataArr = new Uint8Array(analyser.frequencyBinCount);

    const pump = () => {
      if (mySeq !== this.requestSeq || !this.analyser) return;
      this.analyser.getByteTimeDomainData(dataArr);
      let sumSq = 0;
      for (let i = 0; i < dataArr.length; i += 1) {
        const centered = (dataArr[i] - 128) / 128;
        sumSq += centered * centered;
      }
      const rms = Math.sqrt(sumSq / dataArr.length);
      const normalized = Math.min(1, rms * 5.2);
      if (this.levelCallback) {
        this.levelCallback(normalized, true);
      }
      this.rafId = requestAnimationFrame(pump);
    };

    source.onended = () => {
      if (mySeq !== this.requestSeq) return;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      this.activeSource = null;
      if (this.levelCallback) {
        this.levelCallback(0, false);
      }
    };

    source.start(0);
    this.rafId = requestAnimationFrame(pump);
  }
}

export const voicePlayer = new NaturalVoicePlayer();
