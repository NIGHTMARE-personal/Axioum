import React, { useMemo } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  Flame,
  Shield,
  Trophy,
  Zap,
} from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import {
  buildLeagueStandings,
  type LeagueTierName,
} from '../types/brilliantContract';
import { buildStreakActivity } from '../utils/preferencesStore';
import { soundEngine } from '../utils/soundEngine';

interface LeaguesViewProps {
  onOpenTopics: () => void;
  onOpenDaily: () => void;
}

const TIERS: Array<{
  name: LeagueTierName;
  accent: string;
  ring: string;
}> = [
  { name: 'Bronze', accent: '#D97706', ring: 'border-[#D97706]/50' },
  { name: 'Silver', accent: '#94A3B8', ring: 'border-[#94A3B8]/60' },
  { name: 'Gold', accent: '#FACC15', ring: 'border-[#FACC15]/60' },
  { name: 'Obsidian', accent: '#A855F7', ring: 'border-[#A855F7]/60' },
];

export function LeaguesView({ onOpenTopics, onOpenDaily }: LeaguesViewProps) {
  const { state } = useLearner();

  const streakActivity = useMemo(() => buildStreakActivity(state), [state]);
  const weeklyXp = useMemo(
    () => streakActivity.calendar.reduce((sum, day) => sum + day.xpEarned, 0),
    [streakActivity]
  );

  const league = useMemo(
    () =>
      buildLeagueStandings(
        state.profile.displayName,
        weeklyXp,
        streakActivity.currentStreakLength
      ),
    [state.profile.displayName, weeklyXp, streakActivity.currentStreakLength]
  );

  return (
    <main className="max-w-[820px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
      {/* Top Tier Showcase Header */}
      <section className="b-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#141414] border border-[#303030] flex items-center justify-center shrink-0">
              <Shield className="w-7 h-7 text-[#94A3B8]" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#60A5FA]">
                Weekly Competition
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {league.tier} League
              </h1>
              <p className="text-xs text-[#9A9A9A] mt-0.5">
                {league.nextTier
                  ? `Top ${league.promotionCutoff} learners advance to ${league.nextTier} League on Sunday.`
                  : 'You are competing in the top Obsidian division.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] text-right">
              <div className="text-[11px] font-semibold text-[#8E8E8E]">Your rank</div>
              <div className="text-xl font-bold font-mono tabular-nums text-white">
                #{league.userRank}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#141414] border border-[#2B2B2B] text-right">
              <div className="text-[11px] font-semibold text-[#8E8E8E]">7-day XP</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[#FACC15]">
                {league.userWeeklyXp}
              </div>
            </div>
          </div>
        </div>

        {/* Tier Ladder Pills */}
        <div className="grid grid-cols-4 gap-2.5 pt-2 border-t border-[#262626]">
          {TIERS.map((tier) => {
            const isCurrent = tier.name === league.tier;
            return (
              <div
                key={tier.name}
                className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl border transition-colors ${
                  isCurrent
                    ? `bg-[#141414] ${tier.ring}`
                    : 'bg-[#141414]/60 border-[#262626] opacity-65'
                }`}
              >
                <Shield
                  className="w-5 h-5 mb-1.5"
                  style={{ color: tier.accent }}
                  aria-hidden="true"
                />
                <span className="text-xs font-bold text-white">{tier.name}</span>
                {isCurrent && (
                  <span className="text-[10px] font-bold text-[#4ADE80] mt-0.5">
                    Current
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Promotion Status Callout + Quick XP Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[#262626]">
          <p className="text-xs sm:text-sm text-[#D4D4D8] font-medium">
            {league.xpToPromote === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-[#4ADE80] font-semibold">
                <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
                You are in the promotion zone! Keep your lead with a quick lesson.
              </span>
            ) : (
              <span>
                Earn{' '}
                <strong className="font-mono text-[#FACC15]">
                  +{league.xpToPromote} XP
                </strong>{' '}
                more this week to break into the Top {league.promotionCutoff}.
              </span>
            )}
          </p>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenDaily();
              }}
              className="b-btn b-btn-outline px-4 py-2 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <Flame className="w-3.5 h-3.5 text-[#F97316]" aria-hidden="true" />
              <span>Daily Challenge</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onOpenTopics();
              }}
              className="b-btn b-btn-green px-4 py-2 text-xs inline-flex items-center gap-1.5 min-h-[38px]"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Earn XP</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Weekly Leaderboard Table */}
      <section aria-label="League standings" className="b-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#262626] flex items-center justify-between text-xs font-bold text-[#8E8E8E]">
          <span>LEARNER</span>
          <span>WEEKLY XP</span>
        </div>

        <ol className="divide-y divide-[#242424]">
          {league.standings.map((entry) => {
            const showPromotionDivider = entry.rank === league.promotionCutoff;
            return (
              <React.Fragment key={entry.id}>
                <li
                  className={`px-5 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                    entry.isCurrentUser ? 'b-option-selected' : 'hover:bg-[#191919]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-7 text-center font-mono text-sm font-bold tabular-nums shrink-0 ${
                        entry.rank === 1
                          ? 'text-[#FACC15]'
                          : entry.rank === 2
                            ? 'text-[#CBD5E1]'
                            : entry.rank === 3
                              ? 'text-[#FB923C]'
                              : 'text-[#8A8A8A]'
                      }`}
                    >
                      {entry.rank}
                    </span>

                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${
                        entry.isCurrentUser
                          ? 'bg-[#3B66FF] border-[#60A5FA] text-white b-keep-white'
                          : 'bg-[#141414] border-[#303030] text-[#D4D4D8]'
                      }`}
                    >
                      {entry.initials}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {entry.name}
                        </span>
                        {entry.isCurrentUser && (
                          <span className="px-2 py-0.5 rounded-full bg-[#3B66FF] text-white b-keep-white text-[10px] font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#8E8E8E] inline-flex items-center gap-1 mt-0.5">
                        <Zap
                          className="w-3 h-3 text-[#FACC15] fill-[#FACC15]"
                          aria-hidden="true"
                        />
                        <span className="font-mono tabular-nums">
                          {entry.streakDays} day streak
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="font-mono text-sm font-bold tabular-nums text-white shrink-0">
                    {entry.weeklyXp} XP
                  </div>
                </li>

                {showPromotionDivider && league.nextTier && (
                  <li
                    aria-label="Promotion cutoff line"
                    className="px-5 py-2 bg-[#141414] flex items-center justify-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#4ADE80]"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Promotion zone · {league.nextTier} League</span>
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </li>
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
