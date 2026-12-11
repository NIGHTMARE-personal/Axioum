import React, { useEffect, useState } from 'react';
import {
  Check,
  Moon,
  Play,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  VolumeX,
} from 'lucide-react';
import {
  type LearnerPreferences,
  type ThemeMode,
  type TutorVoiceName,
} from '../types/brilliantContract';
import { preferencesStore } from '../utils/preferencesStore';
import { useLearner } from '../context/LearnerContext';
import { soundEngine } from '../utils/soundEngine';
import { voicePlayer } from '../services/tutorClient';

const VOICE_PROFILES: Array<{
  id: TutorVoiceName;
  title: string;
  description: string;
  sampleLine: string;
}> = [
  {
    id: 'Kore',
    title: 'Kore — Warm Tutor',
    description: 'Clear, encouraging Socratic voice ideal for step-by-step math & logic.',
    sampleLine: 'Nice move! Notice how flipping just one bit changes the entire register value.',
  },
  {
    id: 'Puck',
    title: 'Puck — Energetic Coach',
    description: 'Upbeat, conversational cadence for fast daily puzzle sprints.',
    sampleLine: 'Boom! You spotted the shortcut right away. Ready to push the streak higher?',
  },
  {
    id: 'Zephyr',
    title: 'Zephyr — Calm Guide',
    description: 'Steady, thoughtful delivery for deep proofs and probability intuition.',
    sampleLine: 'Take a breath and check the invariant: every balanced step preserves equality.',
  },
];

const DAILY_XP_OPTIONS = [30, 50, 100, 150];

/**
 * Mirrors Brilliant's /settings route (GetAllSettingsData, UpdateSoundEffects,
 * UpdateMotionPreference, UpdateTutorPreferences, and [data-theme] switch).
 */
export function SettingsView() {
  const { state, updateProfileSettings } = useLearner();
  const [prefs, setPrefs] = useState<LearnerPreferences>(() =>
    preferencesStore.getPreferences()
  );
  const [previewingVoice, setPreviewingVoice] = useState<TutorVoiceName | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = preferencesStore.subscribe(setPrefs);
    return () => {
      unsub();
      voicePlayer.stop();
    };
  }, []);

  const flashSaved = (label: string) => {
    setSavedNotice(label);
    window.setTimeout(() => {
      setSavedNotice((cur) => (cur === label ? null : cur));
    }, 2200);
  };

  const handleSetTheme = (theme: ThemeMode) => {
    soundEngine.playTap();
    preferencesStore.updatePreferences({ theme });
    flashSaved(`Theme set to ${theme === 'dark' ? 'Obsidian Dark' : 'Crisp Light'}`);
  };

  const handleToggleSound = () => {
    const next = !prefs.enableSoundEffects;
    preferencesStore.updatePreferences({ enableSoundEffects: next });
    if (next) soundEngine.playTap();
    flashSaved(next ? 'Sound effects enabled' : 'Sound effects muted');
  };

  const handleToggleReducedMotion = () => {
    const next = !prefs.reducedMotion;
    soundEngine.playTap();
    preferencesStore.updatePreferences({ reducedMotion: next });
    flashSaved(next ? 'Reduced motion enabled' : 'Standard animations restored');
  };

  const handleToggleAutoRead = () => {
    const next = !prefs.tutorVoiceAutoRead;
    soundEngine.playTap();
    preferencesStore.updatePreferences({ tutorVoiceAutoRead: next });
    flashSaved(next ? 'Tutor voice auto-read enabled' : 'Tutor voice set to manual');
  };

  const handleSelectVoice = (voiceName: TutorVoiceName) => {
    soundEngine.playTap();
    preferencesStore.updatePreferences({ tutorVoiceName: voiceName });
    flashSaved(`Tutor voice updated to ${voiceName}`);
  };

  const handlePreviewVoice = async (profile: (typeof VOICE_PROFILES)[number]) => {
    if (previewingVoice === profile.id) {
      voicePlayer.stop();
      setPreviewingVoice(null);
      return;
    }
    setPreviewingVoice(profile.id);
    try {
      await voicePlayer.speak(
        profile.sampleLine,
        (_lvl, speaking) => {
          if (!speaking) setPreviewingVoice(null);
        },
        profile.id
      );
    } catch {
      setPreviewingVoice(null);
    }
  };

  const handleSetDailyGoal = async (xp: number) => {
    soundEngine.playTap();
    await updateProfileSettings({ dailyGoalXp: xp });
    flashSaved(`Daily XP target updated to ${xp} XP`);
  };

  return (
    <main className="max-w-[780px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#60A5FA] mb-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Learner Preferences</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Settings
          </h1>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="b-status-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold self-start sm:self-auto"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>

      {/* 1. Appearance (Dark Obsidian vs. Crisp Light via html[data-theme]) */}
      <section className="b-card p-6 space-y-4" aria-labelledby="settings-appearance-heading">
        <div>
          <h2 id="settings-appearance-heading" className="text-base font-bold text-white">
            Appearance
          </h2>
          <p className="text-xs text-[#9A9A9A] mt-0.5">
            Switch between Axiom’s Obsidian Dark theme and Crisp Light mode.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            aria-pressed={prefs.theme === 'dark'}
            onClick={() => handleSetTheme('dark')}
            className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
              prefs.theme === 'dark'
                ? 'b-option-selected'
                : 'border-[#2E2E2E] bg-[#141414] hover:border-[#4A4A4A]'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-[#0F0F0F] border border-[#2E2E2E] flex items-center justify-center text-[#FACC15] shrink-0">
              <Moon className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white">Obsidian Dark</div>
              <div className="text-xs text-[#9A9A9A]">Signature deep charcoal studio</div>
            </div>
            {prefs.theme === 'dark' && (
              <Check className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-pressed={prefs.theme === 'light'}
            onClick={() => handleSetTheme('light')}
            className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5 ${
              prefs.theme === 'light'
                ? 'b-option-selected'
                : 'border-[#2E2E2E] bg-[#141414] hover:border-[#4A4A4A]'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-[#FAF8F2] border border-[#DCDCD4] flex items-center justify-center text-[#EA580C] shrink-0">
              <Sun className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white">Crisp Light</div>
              <div className="text-xs text-[#9A9A9A]">High-contrast daylight paper</div>
            </div>
            {prefs.theme === 'light' && (
              <Check className="w-4 h-4 text-[#3B66FF] shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </section>

      {/* 2. Audio & Natural AI Tutor Voice (UpdateSoundEffects + UpdateTutorPreferences) */}
      <section className="b-card p-6 space-y-5" aria-labelledby="settings-audio-heading">
        <div>
          <h2 id="settings-audio-heading" className="text-base font-bold text-white">
            Sound & Tutor Voice
          </h2>
          <p className="text-xs text-[#9A9A9A] mt-0.5">
            Configure interactive audio cues and choose your AI tutor’s natural speaking voice.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 py-2 border-b border-[#262626]">
            <div>
              <div className="text-sm font-semibold text-white">Interactive sound effects</div>
              <div className="text-xs text-[#9A9A9A]">
                Play tactile marimba chimes on taps, slides, correct checks, and completions.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.enableSoundEffects}
              aria-label="Toggle interactive sound effects"
              onClick={handleToggleSound}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                prefs.enableSoundEffects ? 'bg-[#22C55E]' : 'bg-[#343434]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  prefs.enableSoundEffects ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 py-2 border-b border-[#262626]">
            <div>
              <div className="text-sm font-semibold text-white">Auto-read AI tutor replies</div>
              <div className="text-xs text-[#9A9A9A]">
                Automatically speak Koji’s guidance aloud when chatting on Home or inside lessons.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs.tutorVoiceAutoRead}
              aria-label="Toggle tutor voice auto-read"
              onClick={handleToggleAutoRead}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                prefs.tutorVoiceAutoRead ? 'bg-[#22C55E]' : 'bg-[#343434]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  prefs.tutorVoiceAutoRead ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Natural Voice Picker */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#9A9A9A]">
            Natural Speaking Voice
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {VOICE_PROFILES.map((voice) => {
              const selected = prefs.tutorVoiceName === voice.id;
              const isPlaying = previewingVoice === voice.id;
              return (
                <div
                  key={voice.id}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'b-option-selected'
                      : 'border-[#2E2E2E] bg-[#141414]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectVoice(voice.id)}
                    aria-pressed={selected}
                    className="flex items-center gap-3 text-left flex-1 min-w-0"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected
                          ? 'border-[#3B66FF] bg-[#3B66FF] text-white b-keep-white'
                          : 'border-[#525252]'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white">{voice.title}</div>
                      <div className="text-xs text-[#9A9A9A] truncate">
                        {voice.description}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handlePreviewVoice(voice)}
                    aria-label={isPlaying ? `Stop ${voice.id} preview` : `Preview ${voice.id} voice`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1E1E1E] border border-[#363636] hover:border-[#525252] text-xs font-semibold text-white shrink-0 transition-colors"
                  >
                    {isPlaying ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#5EEAD4] fill-current" aria-hidden="true" />
                        <span>Preview</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Motion Accessibility (UpdateMotionPreference -> data-reduced-motion) & Daily Goal */}
      <section className="b-card p-6 space-y-5" aria-labelledby="settings-goal-heading">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#262626]">
          <div>
            <h2 id="settings-goal-heading" className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A855F7]" aria-hidden="true" />
              <span>Reduced motion</span>
            </h2>
            <p className="text-xs text-[#9A9A9A] mt-0.5">
              Minimize transitions, sliding animations, and circuit pulse effects across the app.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={prefs.reducedMotion}
            aria-label="Toggle reduced motion"
            onClick={handleToggleReducedMotion}
            className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
              prefs.reducedMotion ? 'bg-[#3B66FF]' : 'bg-[#343434]'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                prefs.reducedMotion ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-white">Daily XP goal</h3>
            </div>
            <span className="font-mono text-xs font-bold tabular-nums text-[#4ADE80]">
              {state.profile.dailyGoalXp} XP / day
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {DAILY_XP_OPTIONS.map((xp) => {
              const active = state.profile.dailyGoalXp === xp;
              return (
                <button
                  key={xp}
                  type="button"
                  aria-pressed={active}
                  onClick={() => void handleSetDailyGoal(xp)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold font-mono tabular-nums transition-colors ${
                    active
                      ? 'bg-[#22C55E] border-[#4ADE80] text-[#052E16]'
                      : 'bg-[#141414] border-[#2E2E2E] text-white hover:border-[#4A4A4A]'
                  }`}
                >
                  {xp} XP
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
