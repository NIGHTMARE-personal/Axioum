import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookCheck,
  Check,
  Flame,
  Home,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Settings,
  Shield,
  Sun,
  User,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { NavTab } from '../types/learning';
import { useLearner } from '../context/LearnerContext';
import { soundEngine } from '../utils/soundEngine';
import {
  buildStreakActivity,
  preferencesStore,
} from '../utils/preferencesStore';
import { buildLeagueStandings } from '../types/brilliantContract';

interface TopNavProps {
  activeTab: NavTab | null;
  isLeaguesActive?: boolean;
  isSettingsActive?: boolean;
  onSelectTab: (tab: NavTab) => void;
  onOpenLeagues: () => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'courses', label: 'Topics', Icon: BookCheck },
  { id: 'daily', label: 'Daily', Icon: Flame },
  { id: 'progress', label: 'You', Icon: User },
];

type OpenPopover = 'none' | 'leagues' | 'streak' | 'menu';

export function TopNav({
  activeTab,
  isLeaguesActive = false,
  isSettingsActive = false,
  onSelectTab,
  onOpenLeagues,
  onOpenSettings,
}: TopNavProps) {
  const { user, state, signIn, signOut } = useLearner();
  const [prefs, setPrefs] = useState(() => preferencesStore.getPreferences());
  const [openPopover, setOpenPopover] = useState<OpenPopover>('none');
  const rightControlsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return preferencesStore.subscribe((next) => {
      setPrefs(next);
    });
  }, []);

  useEffect(() => {
    if (openPopover === 'none') return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        rightControlsRef.current &&
        !rightControlsRef.current.contains(e.target as Node)
      ) {
        setOpenPopover('none');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPopover('none');
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openPopover]);

  const streakActivity = useMemo(() => buildStreakActivity(state), [state]);
  const weeklyXp = useMemo(
    () => streakActivity.calendar.reduce((sum, day) => sum + day.xpEarned, 0),
    [streakActivity]
  );
  const leagueSummary = useMemo(
    () =>
      buildLeagueStandings(
        state.profile.displayName,
        weeklyXp,
        streakActivity.currentStreakLength
      ),
    [state.profile.displayName, weeklyXp, streakActivity.currentStreakLength]
  );

  const dailyPercent = Math.min(
    100,
    Math.round(
      (streakActivity.xpEarnedToday / Math.max(1, streakActivity.dailyGoalXp)) *
        100
    )
  );

  const handleTabClick = (id: NavTab) => {
    soundEngine.playTap();
    setOpenPopover('none');
    onSelectTab(id);
  };

  const togglePopover = (target: OpenPopover) => {
    soundEngine.playTap();
    setOpenPopover((prev) => (prev === target ? 'none' : target));
  };

  const toggleSfx = () => {
    const next = !prefs.enableSoundEffects;
    preferencesStore.updatePreferences({ enableSoundEffects: next });
    if (next) soundEngine.playTap();
  };

  const toggleTheme = () => {
    soundEngine.playTap();
    preferencesStore.updatePreferences({
      theme: prefs.theme === 'dark' ? 'light' : 'dark',
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-[#141414] border-b border-[#262626]">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Bold Brilliant Wordmark + Inline Icon Nav Links */}
        <div className="flex items-center gap-7 sm:gap-9 min-w-0">
          <button
            type="button"
            onClick={() => handleTabClick('home')}
            className="inline-flex items-center gap-2 text-[22px] font-bold tracking-tight text-white whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <span>Axiom</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleTabClick(id)}
                  className={`relative h-14 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white font-semibold'
                      : 'text-[#9A9A9A] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span>{label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="top-nav-indicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      aria-hidden="true"
                      className="b-nav-indicator absolute bottom-0 left-0 right-0 h-[2px]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Gradient Ring Account Pill + Leagues Shield + Streaks ⚡ + Hamburger Menu */}
        <div
          ref={rightControlsRef}
          className="flex items-center gap-2 shrink-0"
        >
          {user ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setOpenPopover('none');
                onSelectTab('progress');
              }}
              aria-label={`Learner profile: ${state.profile.displayName}`}
              className="b-ring-pill h-9 hidden sm:inline-flex items-center gap-2 px-4 text-xs whitespace-nowrap shrink-0"
            >
              <span className="max-w-[115px] truncate">
                {state.profile.displayName}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signIn()}
              className="b-ring-pill h-9 px-4 text-xs whitespace-nowrap shrink-0"
            >
              Sign in
            </button>
          )}

          {/* Brilliant LeaguesMenuButton (Shield Icon + Weekly Standings Popover) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => togglePopover('leagues')}
              aria-expanded={openPopover === 'leagues'}
              aria-haspopup="dialog"
              aria-label={`${leagueSummary.tier} League rank #${leagueSummary.userRank}`}
              title={`${leagueSummary.tier} League · #${leagueSummary.userRank}`}
              className={`w-10 h-9 rounded-full border inline-flex items-center justify-center transition-colors ${
                openPopover === 'leagues' || isLeaguesActive
                  ? 'bg-[#242424] border-[#60A5FA] text-white'
                  : 'bg-[#1C1C1C] border-[#303030] text-[#D4D4D8] hover:text-white hover:border-[#4A4A4A]'
              }`}
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {openPopover === 'leagues' && (
                <motion.div
                  role="dialog"
                  aria-label="Weekly league standings"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2.5 w-[300px] sm:w-[320px] b-card p-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)] z-50 space-y-4 origin-top-right"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#141414] border border-[#2E2E2E] flex items-center justify-center">
                        <Shield
                          className="w-4 h-4 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">
                          {leagueSummary.tier} League
                        </div>
                        <div className="text-[11px] text-[#9A9A9A]">
                          Rank #{leagueSummary.userRank} · {leagueSummary.userWeeklyXp} XP this week
                        </div>
                      </div>
                    </div>
                  </div>

                  <ol className="space-y-1.5 pt-1 border-t border-[#262626]">
                    {leagueSummary.standings.slice(0, 4).map((row) => (
                      <li
                        key={row.id}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs ${
                          row.isCurrentUser
                            ? 'b-option-selected font-bold text-white'
                            : 'text-[#D4D4D8]'
                        }`}
                      >
                        <span className="truncate">
                          <span className="font-mono text-[#8A8A8A] mr-2">
                            #{row.rank}
                          </span>
                          {row.name}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#FACC15] shrink-0">
                          {row.weeklyXp} XP
                        </span>
                      </li>
                    ))}
                  </ol>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playTap();
                      setOpenPopover('none');
                      onOpenLeagues();
                    }}
                    className="w-full py-2.5 px-4 rounded-full bg-[#141414] hover:bg-[#242424] border border-[#303030] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View full league</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Brilliant StreaksMenuButton + 7-Day Streak Calendar Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => togglePopover('streak')}
              aria-expanded={openPopover === 'streak'}
              aria-haspopup="dialog"
              aria-label={`${streakActivity.currentStreakLength} day streak menu`}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border transition-colors font-mono text-sm font-bold tabular-nums text-white ${
                openPopover === 'streak'
                  ? 'bg-[#242424] border-[#FACC15]/70'
                  : 'bg-[#1C1C1C] border-[#303030] hover:border-[#4A4A4A]'
              }`}
            >
              <span>{streakActivity.currentStreakLength}</span>
              <Zap
                className="w-4 h-4 text-[#FACC15] fill-[#FACC15]"
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {openPopover === 'streak' && (
                <motion.div
                  role="dialog"
                  aria-label="Streak calendar and daily goal"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2.5 w-[310px] sm:w-[332px] b-card p-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)] z-50 space-y-4 origin-top-right"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-2xl font-bold font-mono tabular-nums text-white">
                          {streakActivity.currentStreakLength}
                        </span>
                        <Zap
                          className="w-5 h-5 text-[#FACC15] fill-[#FACC15]"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-bold text-white">
                          day streak
                        </span>
                      </div>
                      <p className="text-xs text-[#9A9A9A] mt-0.5">
                        Best streak: {streakActivity.longestStreakLength} days
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#141414] border border-[#2E2E2E] text-[11px] font-semibold text-[#60A5FA]">
                      <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{streakActivity.numAvailableStreakCharges} Freezes</span>
                    </div>
                  </div>

                  {/* 7-Day Streak Calendar Strip */}
                  <div className="grid grid-cols-7 gap-1.5 pt-1">
                    {streakActivity.calendar.map((day) => (
                      <div
                        key={day.dateKey}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span
                          className={`text-[10px] font-bold ${
                            day.isToday ? 'text-white' : 'text-[#8A8A8A]'
                          }`}
                        >
                          {day.dayLabel}
                        </span>
                        <div
                          title={`${day.dateKey}: ${day.xpEarned} XP`}
                          className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs font-bold transition-colors ${
                            day.completed
                              ? 'bg-[#22C55E] border-[#4ADE80] text-[#052E16]'
                              : day.isToday
                                ? 'bg-[#141414] border-[#FACC15] text-[#FACC15]'
                                : 'bg-[#141414] border-[#2E2E2E] text-[#666666]'
                          }`}
                        >
                          {day.completed ? (
                            <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                          ) : day.isToday ? (
                            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <span aria-hidden="true">·</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Today's Daily XP Bar */}
                  <div className="pt-2 border-t border-[#2A2A2A] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#9A9A9A] font-medium">Today’s goal</span>
                      <span className="font-mono font-bold tabular-nums text-white">
                        {streakActivity.xpEarnedToday} / {streakActivity.dailyGoalXp} XP
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#242424] overflow-hidden">
                      <div
                        className="h-full bg-[#FACC15] rounded-full transition-all duration-300"
                        style={{ width: `${dailyPercent}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTabClick('progress')}
                    className="w-full py-2.5 px-4 rounded-full bg-[#141414] hover:bg-[#242424] border border-[#303030] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>View full stats</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Brilliant Hamburger Menu (≡) with Quick Links & Live Controls */}
          <div className="relative">
            <button
              type="button"
              onClick={() => togglePopover('menu')}
              aria-expanded={openPopover === 'menu'}
              aria-haspopup="menu"
              aria-label="Open menu"
              className={`w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors ${
                openPopover === 'menu' || isSettingsActive
                  ? 'bg-[#242424] text-white'
                  : 'text-[#D4D4D8] hover:text-white hover:bg-[#1C1C1C]'
              }`}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {openPopover === 'menu' && (
                <motion.div
                  role="menu"
                  aria-label="Account and workspace menu"
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2.5 w-[240px] b-card p-2 shadow-[0_20px_50px_rgba(0,0,0,0.55)] z-50 space-y-1 origin-top-right"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundEngine.playTap();
                      setOpenPopover('none');
                      onOpenLeagues();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-white hover:bg-[#242424] flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Shield className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                      <span>Leagues</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#9A9A9A]">
                      #{leagueSummary.userRank}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleTabClick('daily')}
                    className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-white hover:bg-[#242424] flex items-center gap-2.5 transition-colors"
                  >
                    <Flame className="w-4 h-4 text-[#F97316]" aria-hidden="true" />
                    <span>Daily Challenges</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundEngine.playTap();
                      setOpenPopover('none');
                      onOpenSettings();
                    }}
                    className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-white hover:bg-[#242424] flex items-center gap-2.5 transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#9A9A9A]" aria-hidden="true" />
                    <span>Settings</span>
                  </button>

                  <div className="my-1 border-t border-[#262626]" />

                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={prefs.enableSoundEffects}
                    onClick={toggleSfx}
                    className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-white hover:bg-[#242424] flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {prefs.enableSoundEffects ? (
                        <Volume2 className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-[#737373]" aria-hidden="true" />
                      )}
                      <span>Sound effects</span>
                    </span>
                    <span className="text-[11px] font-bold text-[#9A9A9A]">
                      {prefs.enableSoundEffects ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={toggleTheme}
                    className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-white hover:bg-[#242424] flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      {prefs.theme === 'dark' ? (
                        <Moon className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                      ) : (
                        <Sun className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
                      )}
                      <span>Theme</span>
                    </span>
                    <span className="text-[11px] font-bold text-[#9A9A9A] capitalize">
                      {prefs.theme}
                    </span>
                  </button>

                  <div className="my-1 border-t border-[#262626]" />

                  {user ? (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenPopover('none');
                        void signOut();
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#F87171] hover:bg-[#242424] flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpenPopover('none');
                        void signIn();
                      }}
                      className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-[#60A5FA] hover:bg-[#242424] flex items-center gap-2.5 transition-colors"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Sign in to sync</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#262626] px-3 flex items-center justify-around bg-[#141414]"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleTabClick(id)}
              className={`py-2.5 px-2 inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-white text-white'
                  : 'border-transparent text-[#9A9A9A]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden={true} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
