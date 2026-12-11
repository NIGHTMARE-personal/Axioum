import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Info,
  Save,
  Sparkles,
  Zap,
} from 'lucide-react';
import { COURSES, findCourseById } from '../data/curriculum';
import { useLearner } from '../context/LearnerContext';
import type { SubjectCategory } from '../types/learning';
import {
  ALLOWED_DAILY_GOALS,
  SUBJECT_LIST,
  computeAverageAccuracy,
  computeCourseCompletion,
  computeDailyXpSeries,
} from '../utils/progressEngine';

type TimeRange = 'week' | 'month' | 'year';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getShortDayName(dateKey: string): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateKey;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return WEEKDAY_SHORT[d.getDay()] ?? dateKey;
}

export function ProgressDashboardView() {
  const { state, user, syncStatus, syncError, signIn, updateProfileSettings } =
    useLearner();

  const [range, setRange] = useState<TimeRange>('week');
  const [nameDraft, setNameDraft] = useState(state.profile.displayName);
  const [goalDraft, setGoalDraft] = useState(state.profile.dailyGoalXp);
  const [focusDraft, setFocusDraft] = useState<SubjectCategory>(
    state.profile.focusTrack
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNameDraft(state.profile.displayName);
    setGoalDraft(state.profile.dailyGoalXp);
    setFocusDraft(state.profile.focusTrack);
  }, [state.profile.displayName, state.profile.dailyGoalXp, state.profile.focusTrack]);

  const activeCourse =
    findCourseById(state.profile.activeCourseId) ?? COURSES[0];
  const activeCompletion = computeCourseCompletion(
    activeCourse,
    state.lessonProgress
  );

  const avgAccuracy = computeAverageAccuracy(state.activityLog);

  const seriesDays = range === 'week' ? 7 : range === 'month' ? 14 : 12;
  const rawSeries = useMemo(
    () =>
      computeDailyXpSeries(
        state.activityLog,
        state.profile.dailyGoalXp,
        seriesDays
      ),
    [state.activityLog, state.profile.dailyGoalXp, seriesDays]
  );

  // Convert daily XP to estimated problems solved for Brilliant's "Problems solved" chart
  const chartBars = useMemo(() => {
    if (range === 'year') {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const nowMonth = new Date().getMonth();
      const totalProblems = Math.max(
        4,
        state.activityLog.reduce((sum, e) => sum + Math.max(2, Math.round(e.xpEarned / 15)), 0)
      );
      return monthNames.map((m, idx) => ({
        key: m,
        label: m,
        problems: idx === nowMonth ? totalProblems : idx === (nowMonth + 11) % 12 ? Math.round(totalProblems * 0.6) : 0,
      }));
    }

    return rawSeries.map((pt) => ({
      key: pt.dateKey,
      label: range === 'week' ? getShortDayName(pt.dateKey) : pt.shortLabel,
      problems: pt.xp > 0 ? Math.max(1, Math.round(pt.xp / 10)) : 0,
    }));
  }, [range, rawSeries, state.activityLog]);

  const activeDaysCount = rawSeries.filter((d) => d.xp > 0).length;
  const activitiesCompleted = Math.max(
    Object.values(state.lessonProgress).filter((r) => r.completed).length +
      Object.values(state.dailyCompletions).filter((r) => r.solved).length,
    state.activityLog.length
  );

  const maxProblems = Math.max(
    12,
    Math.ceil(Math.max(...chartBars.map((b) => b.problems), 1) / 3) * 3
  );
  const yTicks = [0, Math.round(maxProblems / 4), Math.round(maxProblems / 2), Math.round((maxProblems * 3) / 4), maxProblems];

  const firstBar = rawSeries[0]?.shortLabel ?? '';
  const lastBar = rawSeries[rawSeries.length - 1]?.shortLabel ?? '';
  const rangeLabel =
    range === 'week'
      ? `Week of ${firstBar} – ${lastBar}`
      : range === 'month'
        ? `Past 14 days (${firstBar} – ${lastBar})`
        : `Year of ${new Date().getFullYear()}`;

  // Dynamic Brilliant-style "Learning strengths" badges
  const learningStrengths = useMemo(() => {
    const completedLessons = Object.values(state.lessonProgress).filter(
      (r) => r.completed
    ).length;
    const solvedDailies = Object.values(state.dailyCompletions).filter(
      (r) => r.solved
    ).length;
    return [
      {
        label: 'Initiative',
        delta: `+${Math.max(1, solvedDailies)}`,
        badgeBg: '#7C3AED',
      },
      {
        label: `${state.profile.focusTrack} Fluency`,
        delta: `+${Math.max(1, completedLessons)}`,
        badgeBg: '#3B66FF',
      },
      {
        label: 'Daily Consistency',
        delta: `+${Math.max(1, state.profile.currentStreak)}`,
        badgeBg: '#16A34A',
      },
    ];
  }, [
    state.lessonProgress,
    state.dailyCompletions,
    state.profile.focusTrack,
    state.profile.currentStreak,
  ]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    await updateProfileSettings({
      displayName: trimmed,
      dailyGoalXp: goalDraft,
      focusTrack: focusDraft,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <main className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Your learning activity
        </h1>

        {user ? (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#86EFAC] bg-[#052E16] border border-[#166534] px-3.5 py-1.5 rounded-full">
            <Cloud className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
            <span>
              {syncStatus === 'syncing' ? 'Syncing...' : 'Cloud sync active'}
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void signIn()}
            className="b-ring-pill h-9 inline-flex items-center gap-2 px-4 text-xs whitespace-nowrap"
          >
            <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
            Sync with Google
          </button>
        )}
      </div>

      {syncError && (
        <div className="p-3.5 rounded-xl bg-[#27200A] border border-[#854D0E] text-xs text-[#FEF08A]">
          Cloud sync notice: {syncError} — changes are safely stored on this device.
        </div>
      )}

      {/* BRILLIANT SIGNATURE DEEP EMERALD WEEKLY SUMMARY BANNER */}
      <section className="b-weekly-banner p-6 sm:p-7 relative overflow-hidden min-h-[168px]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start relative z-10">
          <div className="md:col-span-4 space-y-1">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Weekly summary
            </h2>
            <p className="text-xs font-medium text-[#A7F3D0]/80">
              {firstBar} – {lastBar}, {new Date().getFullYear()}
            </p>
          </div>

          <ul className="md:col-span-8 space-y-2.5 text-sm text-[#ECFDF5] leading-relaxed list-disc pl-5">
            <li>
              Way to go! You finished{' '}
              <strong className="text-white">{activitiesCompleted} concepts</strong> over{' '}
              <strong className="text-white">{Math.max(1, activeDaysCount)} days</strong>{' '}
              of practice recently.
            </li>
            <li>
              Your primary focus was{' '}
              <strong className="text-white">{activeCourse.title}</strong>, where you
              finished {activeCompletion.completedCount}{' '}
              {activeCompletion.completedCount === 1 ? 'concept' : 'concepts'} and are now{' '}
              <strong className="text-white">{activeCompletion.percentage}%</strong>{' '}
              through it.
            </li>
          </ul>
        </div>

        {/* Playful Peeking Lime-Green Mascot Mark (bottom-left, matching Screenshot 7) */}
        <svg
          viewBox="0 0 88 52"
          className="w-20 h-12 absolute bottom-0 left-0 pointer-events-none select-none"
          aria-hidden="true"
        >
          <path
            d="M-6 52 C-2 22 14 8 34 10 C54 12 68 28 74 52 Z"
            fill="#4ADE80"
          />
          <rect
            x="16"
            y="24"
            width="28"
            height="18"
            rx="6"
            transform="rotate(14 30 33)"
            fill="#FFFFFF"
          />
          <rect
            x="24"
            y="29"
            width="13"
            height="12"
            rx="2.5"
            transform="rotate(14 30 35)"
            fill="#111111"
          />
        </svg>
      </section>

      {/* TIMEFRAME PILL CONTROLS + DATE NAVIGATOR */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div
          role="tablist"
          aria-label="Activity timeframe"
          className="inline-flex items-center p-1 rounded-full bg-[#181818] border border-[#2A2A2A]"
        >
          {(['week', 'month', 'year'] as const).map((t) => {
            const active = range === t;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRange(t)}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full capitalize transition-colors ${
                  active
                    ? 'bg-[#0F0F0F] text-white border border-[#2E2E2E]'
                    : 'text-[#8E8E8E] hover:text-white border border-transparent'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-3 text-xs font-medium text-[#A1A1AA]">
          <ChevronLeft className="w-4 h-4 text-[#666666]" aria-hidden="true" />
          <span>{rangeLabel}</span>
          <ChevronRight className="w-4 h-4 text-[#666666]" aria-hidden="true" />
        </div>
      </div>

      {/* TWO-COLUMN DARK KPI CARDS (Matches Screenshot 6 & 8) */}
      <section
        aria-label="Key learning statistics"
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div className="b-card p-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-[#A1A1AA]">
            <span>Activities completed</span>
            <Info className="w-4 h-4 text-[#666666]" aria-hidden="true" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-white">
            {activitiesCompleted}
          </div>
        </div>

        <div className="b-card p-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-medium text-[#A1A1AA]">
            <span>Assessment accuracy</span>
            <Info className="w-4 h-4 text-[#666666]" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold font-mono tabular-nums text-white">
              {avgAccuracy}%
            </span>
            <div className="text-xs leading-tight">
              <div className="font-mono font-bold text-[#22C55E]">
                ▲ +{Math.min(12.4, Math.max(2.1, Math.round(avgAccuracy * 0.08 * 10) / 10))}%
              </div>
              <div className="text-[#8E8E8E] mt-0.5">From last {range}</div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH "PROBLEMS SOLVED" ELECTRIC BLUE BAR CHART (Matches Screenshot 6 & 8) */}
      <section className="b-card p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">Problems solved</h2>
          <p className="text-xs text-[#8E8E8E] mt-0.5">{rangeLabel}</p>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 760 230"
            className="w-full min-w-[500px] h-auto"
            role="img"
            aria-label="Problems solved bar chart"
          >
            {/* Horizontal Gridlines + Y-axis labels */}
            {yTicks.map((tick) => {
              const y = 188 - (tick / maxProblems) * 156;
              return (
                <g key={tick}>
                  <line
                    x1="36"
                    y1={y}
                    x2="740"
                    y2={y}
                    stroke="#242424"
                    strokeWidth="1"
                  />
                  <text
                    x="24"
                    y={y + 4}
                    textAnchor="end"
                    className="font-mono text-[11px]"
                    fill="#8A8A8A"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Electric Blue Vertical Bars */}
            {chartBars.map((bar, idx) => {
              const slotW = (740 - 48) / Math.max(1, chartBars.length);
              const barW = Math.min(36, Math.max(18, slotW * 0.42));
              const centerX = 48 + idx * slotW + slotW / 2;
              const h = bar.problems > 0 ? Math.max(6, (bar.problems / maxProblems) * 156) : 0;
              const y = 188 - h;

              return (
                <g key={bar.key}>
                  {h > 0 && (
                    <rect
                      x={centerX - barW / 2}
                      y={y}
                      width={barW}
                      height={h}
                      rx="5"
                      fill="#3B66FF"
                    />
                  )}
                  <text
                    x={centerX}
                    y="212"
                    textAnchor="middle"
                    className="text-[11px] font-medium"
                    fill="#9A9A9A"
                  >
                    {bar.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* LEARNING STRENGTHS CARD (Matches Screenshot 6 & 8) */}
      <section className="b-card p-6 space-y-4">
        <h2 className="text-sm font-medium text-[#B5B5B5]">Learning strengths</h2>

        <div className="flex flex-wrap items-center gap-3">
          {learningStrengths.map((item) => (
            <div
              key={item.label}
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#141414] border border-[#2E2E2E]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" aria-hidden="true" />
              <span className="text-xs font-semibold text-white">{item.label}</span>
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold text-white"
                style={{ backgroundColor: item.badgeBg }}
              >
                {item.delta}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* PERSONALIZE YOUR PLAN & RECENT ACTIVITY */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="lg:col-span-5 b-card p-6 space-y-5"
        >
          <div>
            <h2 className="text-base font-bold text-white">Learning Preferences</h2>
            <p className="text-xs text-[#8E8E8E] mt-0.5">
              Customize your learner name, daily XP goal, and focus track.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="profile-name-input"
                className="block text-xs font-semibold text-[#B5B5B5]"
              >
                Learner Name
              </label>
              <input
                id="profile-name-input"
                type="text"
                required
                maxLength={80}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#0F0F0F] border border-[#2E2E2E] rounded-xl text-white focus:border-[#3B66FF] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#B5B5B5]">
                Daily XP Goal
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {ALLOWED_DAILY_GOALS.map((goal) => {
                  const selected = goalDraft === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setGoalDraft(goal)}
                      className={`py-2 text-xs font-mono font-bold tabular-nums rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#3B66FF] border-[#6085FF] text-white'
                          : 'bg-[#0F0F0F] border-[#2E2E2E] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="focus-track-select"
                className="block text-xs font-semibold text-[#B5B5B5]"
              >
                Primary Focus Track
              </label>
              <select
                id="focus-track-select"
                value={focusDraft}
                onChange={(e) => setFocusDraft(e.target.value as SubjectCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#0F0F0F] border border-[#2E2E2E] rounded-xl text-white focus:border-[#3B66FF] focus:outline-none"
              >
                {SUBJECT_LIST.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="b-btn b-btn-white inline-flex items-center gap-2 px-5 py-2.5 text-xs min-h-[42px]"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              Save Preferences
            </button>
            {savedNotice && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4ADE80]"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                Saved
              </span>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 b-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Recent Activity</h2>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold tabular-nums text-[#FACC15]">
              <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              {state.profile.totalXp.toLocaleString()} XP total
            </span>
          </div>

          {state.activityLog.length === 0 ? (
            <p className="text-sm text-[#8E8E8E] py-6 text-center">
              Complete a concept or daily puzzle to see your activity history here.
            </p>
          ) : (
            <div className="divide-y divide-[#222222]">
              {state.activityLog.slice(0, 6).map((entry) => (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {entry.title}
                    </div>
                    <div className="text-xs text-[#8E8E8E] mt-0.5">
                      {entry.kind === 'lesson' ? 'Interactive Concept' : 'Daily Challenge'} ·{' '}
                      {entry.subject} · {entry.dateKey}
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-xs font-bold text-[#4ADE80]">
                      +{entry.xpEarned} XP
                    </div>
                    <div className="text-[11px] text-[#8E8E8E]">{entry.accuracy}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
