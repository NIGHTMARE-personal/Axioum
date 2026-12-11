import type {
  LearnerPreferences,
  StreakActivity,
  StreakCalendarDay,
  ThemeMode,
  TutorVoiceName,
} from '../types/brilliantContract';
import type { LearnerState } from '../types/learning';
import { formatDateKey } from './progressEngine';
import { soundEngine } from './soundEngine';

const PREFS_STORAGE_KEY = 'axiom_prefs_v1';

export const DEFAULT_PREFERENCES: LearnerPreferences = {
  theme: 'dark',
  reducedMotion: false,
  enableSoundEffects: true,
  tutorVoiceName: 'Kore',
  tutorVoiceAutoRead: true,
};

const VALID_THEMES: ThemeMode[] = ['dark', 'light'];
const VALID_VOICES: TutorVoiceName[] = ['Kore', 'Puck', 'Zephyr'];

export function sanitizePreferences(
  raw: Partial<LearnerPreferences> | null | undefined
): LearnerPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PREFERENCES };
  }
  return {
    theme: VALID_THEMES.includes(raw.theme as ThemeMode)
      ? (raw.theme as ThemeMode)
      : DEFAULT_PREFERENCES.theme,
    reducedMotion:
      typeof raw.reducedMotion === 'boolean'
        ? raw.reducedMotion
        : DEFAULT_PREFERENCES.reducedMotion,
    enableSoundEffects:
      typeof raw.enableSoundEffects === 'boolean'
        ? raw.enableSoundEffects
        : DEFAULT_PREFERENCES.enableSoundEffects,
    tutorVoiceName: VALID_VOICES.includes(raw.tutorVoiceName as TutorVoiceName)
      ? (raw.tutorVoiceName as TutorVoiceName)
      : DEFAULT_PREFERENCES.tutorVoiceName,
    tutorVoiceAutoRead:
      typeof raw.tutorVoiceAutoRead === 'boolean'
        ? raw.tutorVoiceAutoRead
        : DEFAULT_PREFERENCES.tutorVoiceAutoRead,
  };
}

/**
 * Pure builder matching Brilliant's GetHomePage -> session.activeUser.activity.streak
 * Builds a 7-day rolling streak calendar strip from the learner's activityLog.
 */
export function buildStreakActivity(
  state: LearnerState,
  now: Date = new Date()
): StreakActivity {
  const todayKey = formatDateKey(now);
  const xpByDay = new Map<string, number>();
  let problemsAttemptedToday = 0;

  for (const entry of state.activityLog) {
    xpByDay.set(entry.dateKey, (xpByDay.get(entry.dateKey) ?? 0) + entry.xpEarned);
    if (entry.dateKey === todayKey) {
      problemsAttemptedToday += 1;
    }
  }

  const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const calendar: StreakCalendarDay[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const dateKey = formatDateKey(d);
    const xpEarned = xpByDay.get(dateKey) ?? 0;
    const isToday = offset === 0;
    const completed = xpEarned > 0 || (offset > 0 && offset <= state.profile.currentStreak && state.profile.lastActiveDate >= dateKey);
    calendar.push({
      dateKey,
      dayLabel: dayLetters[d.getDay()],
      completed,
      isToday,
      streakChargeUsed: false,
      xpEarned,
    });
  }

  const xpEarnedToday = xpByDay.get(todayKey) ?? 0;

  return {
    currentStreakLength: state.profile.currentStreak,
    longestStreakLength: state.profile.longestStreak,
    problemsAttemptedToday,
    problemsRequiredToday: 1,
    xpEarnedToday,
    dailyGoalXp: state.profile.dailyGoalXp,
    numAvailableStreakCharges: 2,
    calendar,
  };
}

type PrefsListener = (prefs: LearnerPreferences) => void;

class PreferencesStore {
  private prefs: LearnerPreferences;
  private listeners = new Set<PrefsListener>();

  constructor() {
    this.prefs = this.load();
  }

  private load(): LearnerPreferences {
    if (typeof window === 'undefined') {
      return { ...DEFAULT_PREFERENCES };
    }
    try {
      const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) {
        return {
          ...DEFAULT_PREFERENCES,
          enableSoundEffects: soundEngine.isEnabled(),
        };
      }
      return sanitizePreferences(JSON.parse(raw) as Partial<LearnerPreferences>);
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  }

  public applyToDom(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', this.prefs.theme);
    root.setAttribute('data-reduced-motion', String(this.prefs.reducedMotion));
    root.style.colorScheme = this.prefs.theme;
    soundEngine.setEnabled(this.prefs.enableSoundEffects);
  }

  public getPreferences(): LearnerPreferences {
    return { ...this.prefs };
  }

  public updatePreferences(patch: Partial<LearnerPreferences>): LearnerPreferences {
    this.prefs = sanitizePreferences({ ...this.prefs, ...patch });
    this.applyToDom();
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(this.prefs));
      } catch {
        // Ignore storage restrictions
      }
    }
    this.listeners.forEach((fn) => fn(this.getPreferences()));
    return this.getPreferences();
  }

  public subscribe(listener: PrefsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const preferencesStore = new PreferencesStore();
