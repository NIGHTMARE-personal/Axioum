import React, { useState } from 'react';
import { Calendar, Check, Zap } from 'lucide-react';
import { DAILY_CHALLENGES } from '../data/curriculum';
import { useLearner } from '../context/LearnerContext';
import { InteractiveStage } from './labs/InteractiveStage';

interface DailyChallengeViewProps {
  initialChallengeId?: string;
}

export function DailyChallengeView({ initialChallengeId }: DailyChallengeViewProps) {
  const { state, recordDailyCompletion } = useLearner();
  const [selectedId, setSelectedId] = useState<string>(
    initialChallengeId && DAILY_CHALLENGES.some((c) => c.id === initialChallengeId)
      ? initialChallengeId
      : DAILY_CHALLENGES[0].id
  );
  const [justSolvedBanner, setJustSolvedBanner] = useState<{
    challengeId: string;
    xpAwarded: number;
    newStreak: number;
  } | null>(null);

  const activeChallenge =
    DAILY_CHALLENGES.find((c) => c.id === selectedId) ?? DAILY_CHALLENGES[0];
  const isSolved = Boolean(state.dailyCompletions[activeChallenge.id]?.solved);
  const solvedCount = DAILY_CHALLENGES.filter(
    (c) => state.dailyCompletions[c.id]?.solved
  ).length;

  const handleChallengeSolved = async (attempts: number) => {
    const res = await recordDailyCompletion(activeChallenge, attempts);
    setJustSolvedBanner({
      challengeId: activeChallenge.id,
      xpAwarded: res.xpAwarded,
      newStreak: res.newStreak,
    });
  };

  return (
    <main className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Daily Challenges
          </h1>
          <p className="text-sm text-[#9A9A9A]">
            One sharp, hands-on STEM puzzle every day to keep your intuition and streak active.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[#9A9A9A]">
          <span>
            Solved: <strong className="text-white">{solvedCount}/{DAILY_CHALLENGES.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5 text-white font-bold">
            <Zap className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" aria-hidden="true" />
            {state.profile.currentStreak}d streak
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <section className="lg:col-span-8 b-card p-6 sm:p-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-[#60A5FA]">
                {activeChallenge.dateLabel} · {activeChallenge.subject} · {activeChallenge.difficulty}
              </span>
              <span className="font-mono tabular-nums text-[#4ADE80]">
                {isSolved ? 'Completed' : `+${activeChallenge.xpReward} XP`}
              </span>
            </div>
            <h2 className="text-2xl font-bold text-white">{activeChallenge.title}</h2>
            <p className="text-[15px] text-[#D4D4D8] leading-relaxed max-w-[66ch]">
              {activeChallenge.prompt}
            </p>
          </div>

          {justSolvedBanner?.challengeId === activeChallenge.id && (
            <div className="p-4 rounded-2xl bg-[#052E16] border border-[#22C55E] flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="inline-flex items-center gap-2 font-bold text-[#ECFDF5]">
                <Check className="w-4 h-4 text-[#4ADE80] stroke-[3]" aria-hidden="true" />
                {justSolvedBanner.xpAwarded > 0
                  ? `Challenge solved! +${justSolvedBanner.xpAwarded} XP added.`
                  : 'Challenge verified! Already completed earlier.'}
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-[#86EFAC]">
                Streak: {justSolvedBanner.newStreak} days
              </span>
            </div>
          )}

          <InteractiveStage
            stepKey={`daily-${activeChallenge.id}`}
            widget={activeChallenge.widget}
            hint={activeChallenge.hint}
            explanation={activeChallenge.explanation}
            onSolved={(attempts) => void handleChallengeSolved(attempts)}
            alreadySolved={isSolved}
            stickyBottomBar={false}
          />
        </section>

        <aside className="lg:col-span-4 b-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white inline-flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#8E8E8E]" aria-hidden="true" />
              Recent Archive
            </h2>
            <span className="text-xs text-[#8E8E8E]">Select to play</span>
          </div>

          <ul className="space-y-2.5">
            {DAILY_CHALLENGES.map((challenge) => {
              const selected = challenge.id === activeChallenge.id;
              const solved = Boolean(state.dailyCompletions[challenge.id]?.solved);
              return (
                <li key={challenge.id}>
                  <button
                    type="button"
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => {
                      setSelectedId(challenge.id);
                      setJustSolvedBanner(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-[#1A2238] border-[#3B66FF]'
                        : 'bg-[#181818] border-[#2A2A2A] hover:border-[#4A4A4A]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-[#8E8E8E]">
                        {challenge.dateLabel} · {challenge.subject}
                      </div>
                      <div className="text-sm font-bold text-white truncate mt-0.5">
                        {challenge.title}
                      </div>
                    </div>

                    {solved ? (
                      <span
                        className="w-6 h-6 rounded-full bg-[#22C55E] text-[#052E16] inline-flex items-center justify-center shrink-0"
                        aria-label="Solved"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="font-mono text-xs font-bold tabular-nums text-[#4ADE80] shrink-0">
                        +{challenge.xpReward}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </main>
  );
}
