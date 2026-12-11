import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGoogle,
  signOutAccount,
} from '../services/firebase';
import type {
  ActivityLogRecord,
  DailyChallengeDefinition,
  LearnerState,
  LessonDefinition,
  SubjectCategory,
  UserProfileData,
} from '../types/learning';
import {
  VALID_ID_REGEX,
  computeUpdatedStreak,
  createStarterLearnerState,
  formatDateKey,
  sanitizeProfilePatch,
} from '../utils/progressEngine';

const LOCAL_STORAGE_KEY = 'axiom_learner_state_v1';

interface LearnerContextValue {
  state: LearnerState;
  user: User | null;
  authReady: boolean;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  syncError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  recordLessonCompletion: (
    lesson: LessonDefinition,
    subject: SubjectCategory,
    accuracy: number
  ) => Promise<{ xpAwarded: number; newStreak: number }>;
  recordDailyCompletion: (
    challenge: DailyChallengeDefinition,
    attempts: number
  ) => Promise<{ xpAwarded: number; newStreak: number }>;
  updateProfileSettings: (patch: Partial<UserProfileData>) => Promise<void>;
  setActiveCourse: (courseId: string) => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function loadLocalLearnerState(): LearnerState {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return createStarterLearnerState();
    }
    const parsed = JSON.parse(raw) as LearnerState;
    if (parsed && parsed.profile && parsed.lessonProgress && Array.isArray(parsed.activityLog)) {
      return parsed;
    }
  } catch {
    // Fall back to deterministic starter seed if localStorage is unavailable or malformed
  }
  return createStarterLearnerState();
}

function saveLocalLearnerState(state: LearnerState): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota exceptions
  }
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnerState>(() => loadLocalLearnerState());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [syncError, setSyncError] = useState<string | null>(null);

  // Persist local guest mirror whenever state changes
  useEffect(() => {
    saveLocalLearnerState(state);
  }, [state]);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load authenticated learner documents from Firestore once auth is ready
  useEffect(() => {
    if (!authReady || !user) {
      setSyncStatus('local');
      return;
    }

    let cancelled = false;
    const uid = user.uid;

    async function hydrateFromFirestore() {
      setSyncStatus('syncing');
      setSyncError(null);
      const userPath = `users/${uid}`;
      try {
        const profileRef = doc(db, 'users', uid);
        const profileSnap = await getDoc(profileRef);

        let hydratedProfile: UserProfileData;
        if (!profileSnap.exists()) {
          const todayKey = formatDateKey(new Date());
          const cleanName = (user?.displayName || 'Axiom Learner').trim().slice(0, 80) || 'Axiom Learner';
          hydratedProfile = {
            uid,
            displayName: cleanName,
            dailyGoalXp: 100,
            focusTrack: 'Logic',
            activeCourseId: 'logic-circuits',
            totalXp: 0,
            currentStreak: 0,
            longestStreak: 0,
            lastActiveDate: todayKey,
          };
          await setDoc(profileRef, {
            ...hydratedProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = profileSnap.data();
          hydratedProfile = {
            uid,
            displayName: typeof data.displayName === 'string' ? data.displayName : 'Axiom Learner',
            dailyGoalXp: typeof data.dailyGoalXp === 'number' ? data.dailyGoalXp : 100,
            focusTrack: (data.focusTrack as SubjectCategory) || 'Logic',
            activeCourseId: typeof data.activeCourseId === 'string' ? data.activeCourseId : 'logic-circuits',
            totalXp: typeof data.totalXp === 'number' ? data.totalXp : 0,
            currentStreak: typeof data.currentStreak === 'number' ? data.currentStreak : 0,
            longestStreak: typeof data.longestStreak === 'number' ? data.longestStreak : 0,
            lastActiveDate: typeof data.lastActiveDate === 'string' ? data.lastActiveDate : formatDateKey(new Date()),
          };
        }

        const lessonsPath = `users/${uid}/lessonProgress`;
        const lessonsSnap = await getDocs(
          query(collection(db, lessonsPath), where('userId', '==', uid), limit(50))
        );
        const lessonProgress: LearnerState['lessonProgress'] = {};
        lessonsSnap.forEach((docSnap) => {
          const d = docSnap.data();
          lessonProgress[docSnap.id] = {
            lessonId: docSnap.id,
            courseId: String(d.courseId || ''),
            completed: Boolean(d.completed),
            bestAccuracy: Number(d.bestAccuracy || 0),
            xpEarned: Number(d.xpEarned || 0),
            attempts: Number(d.attempts || 1),
            completedAt: timestampToIso(d.completedAt),
          };
        });

        const dailiesPath = `users/${uid}/dailyCompletions`;
        const dailiesSnap = await getDocs(
          query(collection(db, dailiesPath), where('userId', '==', uid), limit(50))
        );
        const dailyCompletions: LearnerState['dailyCompletions'] = {};
        dailiesSnap.forEach((docSnap) => {
          const d = docSnap.data();
          dailyCompletions[docSnap.id] = {
            challengeId: docSnap.id,
            solved: Boolean(d.solved),
            xpEarned: Number(d.xpEarned || 0),
            attempts: Number(d.attempts || 1),
            completedAt: timestampToIso(d.completedAt),
          };
        });

        const activityPath = `users/${uid}/activityLog`;
        const activitySnap = await getDocs(
          query(
            collection(db, activityPath),
            where('userId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          )
        );
        const activityLog: ActivityLogRecord[] = [];
        activitySnap.forEach((docSnap) => {
          const d = docSnap.data();
          activityLog.push({
            id: docSnap.id,
            kind: d.kind === 'daily_challenge' ? 'daily_challenge' : 'lesson',
            itemId: String(d.itemId || ''),
            title: String(d.title || ''),
            subject: (d.subject as SubjectCategory) || 'Logic',
            xpEarned: Number(d.xpEarned || 0),
            accuracy: Number(d.accuracy || 100),
            dateKey: String(d.dateKey || formatDateKey(new Date())),
            createdAt: timestampToIso(d.createdAt),
          });
        });

        if (!cancelled) {
          setState({
            profile: hydratedProfile,
            lessonProgress,
            dailyCompletions,
            activityLog,
          });
          setSyncStatus('synced');
        }
      } catch (err) {
        if (!cancelled) {
          setSyncStatus('error');
          setSyncError(err instanceof Error ? err.message : 'Unable to sync progress.');
          try {
            handleFirestoreError(err, OperationType.GET, userPath);
          } catch {
            // Surface safely via syncError state instead of crashing guests
          }
        }
      }
    }

    void hydrateFromFirestore();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const signIn = useCallback(async () => {
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Sign-in was canceled or blocked.');
    }
  }, []);

  const signOut = useCallback(async () => {
    await signOutAccount();
    setState(loadLocalLearnerState());
    setSyncStatus('local');
  }, []);

  const updateProfileSettings = useCallback(
    async (patch: Partial<UserProfileData>) => {
      const sanitized = sanitizeProfilePatch(patch);
      if (Object.keys(sanitized).length === 0) return;

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...sanitized,
        },
      }));

      if (user) {
        const userPath = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        }
      }
    },
    [user]
  );

  const setActiveCourse = useCallback(
    (courseId: string) => {
      if (!VALID_ID_REGEX.test(courseId)) return;
      void updateProfileSettings({ activeCourseId: courseId });
    },
    [updateProfileSettings]
  );

  const recordLessonCompletion = useCallback(
    async (lesson: LessonDefinition, subject: SubjectCategory, accuracy: number) => {
      const todayKey = formatDateKey(new Date());
      const nowIso = new Date().toISOString();
      const clampedAccuracy = Math.max(0, Math.min(100, Math.round(accuracy)));

      const existingRec = state.lessonProgress[lesson.id];
      const xpAwarded = existingRec?.completed ? Math.round(lesson.xpReward * 0.4) : lesson.xpReward;
      const nextStreakInfo = computeUpdatedStreak(
        state.profile.currentStreak,
        state.profile.longestStreak,
        state.profile.lastActiveDate,
        todayKey
      );
      const nextTotalXp = state.profile.totalXp + xpAwarded;
      const entryId = `act_${Date.now()}_${lesson.id.slice(0, 16)}`;

      const nextRecord = {
        lessonId: lesson.id,
        courseId: lesson.courseId,
        completed: true,
        bestAccuracy: Math.max(existingRec?.bestAccuracy ?? 0, clampedAccuracy),
        xpEarned: (existingRec?.xpEarned ?? 0) + xpAwarded,
        attempts: (existingRec?.attempts ?? 0) + 1,
        completedAt: nowIso,
      };

      const newActivity: ActivityLogRecord = {
        id: entryId,
        kind: 'lesson',
        itemId: lesson.id,
        title: lesson.title.slice(0, 120),
        subject,
        xpEarned: xpAwarded,
        accuracy: clampedAccuracy,
        dateKey: todayKey,
        createdAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          activeCourseId: lesson.courseId,
          totalXp: prev.profile.totalXp + xpAwarded,
          currentStreak: nextStreakInfo.currentStreak,
          longestStreak: nextStreakInfo.longestStreak,
          lastActiveDate: nextStreakInfo.lastActiveDate,
        },
        lessonProgress: {
          ...prev.lessonProgress,
          [lesson.id]: nextRecord,
        },
        activityLog: [newActivity, ...prev.activityLog].slice(0, 60),
      }));

      if (user) {
        const uid = user.uid;
        const progressPath = `users/${uid}/lessonProgress/${lesson.id}`;
        try {
          if (existingRec) {
            await updateDoc(doc(db, 'users', uid, 'lessonProgress', lesson.id), {
              bestAccuracy: nextRecord.bestAccuracy,
              xpEarned: nextRecord.xpEarned,
              attempts: nextRecord.attempts,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', uid, 'lessonProgress', lesson.id), {
              userId: uid,
              courseId: lesson.courseId,
              lessonId: lesson.id,
              completed: true,
              bestAccuracy: nextRecord.bestAccuracy,
              xpEarned: nextRecord.xpEarned,
              attempts: 1,
              completedAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }

          await setDoc(doc(db, 'users', uid, 'activityLog', entryId), {
            userId: uid,
            kind: 'lesson',
            itemId: lesson.id,
            title: lesson.title.slice(0, 120),
            subject,
            xpEarned: xpAwarded,
            accuracy: clampedAccuracy,
            dateKey: todayKey,
            createdAt: serverTimestamp(),
          });

          await updateDoc(doc(db, 'users', uid), {
            activeCourseId: lesson.courseId,
            totalXp: nextTotalXp,
            currentStreak: nextStreakInfo.currentStreak,
            longestStreak: nextStreakInfo.longestStreak,
            lastActiveDate: nextStreakInfo.lastActiveDate,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, progressPath);
        }
      }

      return { xpAwarded, newStreak: nextStreakInfo.currentStreak };
    },
    [state, user]
  );

  const recordDailyCompletion = useCallback(
    async (challenge: DailyChallengeDefinition, attempts: number) => {
      const todayKey = formatDateKey(new Date());
      const nowIso = new Date().toISOString();
      const existing = state.dailyCompletions[challenge.id];
      const xpAwarded = existing?.solved ? 0 : challenge.xpReward;
      const accuracy = Math.max(50, Math.round(100 - Math.max(0, attempts - 1) * 15));

      const nextStreakInfo = computeUpdatedStreak(
        state.profile.currentStreak,
        state.profile.longestStreak,
        state.profile.lastActiveDate,
        todayKey
      );
      const nextTotalXp = state.profile.totalXp + xpAwarded;
      const entryId = `daily_${Date.now()}_${challenge.id.slice(0, 16)}`;

      const nextDaily = {
        challengeId: challenge.id,
        solved: true,
        xpEarned: existing?.solved ? existing.xpEarned : challenge.xpReward,
        attempts: Math.max(1, attempts),
        completedAt: nowIso,
      };

      const newActivity: ActivityLogRecord | null =
        xpAwarded > 0
          ? {
              id: entryId,
              kind: 'daily_challenge',
              itemId: challenge.id,
              title: challenge.title.slice(0, 120),
              subject: challenge.subject,
              xpEarned: xpAwarded,
              accuracy,
              dateKey: todayKey,
              createdAt: nowIso,
            }
          : null;

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          totalXp: prev.profile.totalXp + xpAwarded,
          currentStreak: nextStreakInfo.currentStreak,
          longestStreak: nextStreakInfo.longestStreak,
          lastActiveDate: nextStreakInfo.lastActiveDate,
        },
        dailyCompletions: {
          ...prev.dailyCompletions,
          [challenge.id]: nextDaily,
        },
        activityLog: newActivity
          ? [newActivity, ...prev.activityLog].slice(0, 60)
          : prev.activityLog,
      }));

      if (user && !existing?.solved) {
        const uid = user.uid;
        const dailyPath = `users/${uid}/dailyCompletions/${challenge.id}`;
        try {
          await setDoc(doc(db, 'users', uid, 'dailyCompletions', challenge.id), {
            userId: uid,
            challengeId: challenge.id,
            solved: true,
            xpEarned: challenge.xpReward,
            attempts: Math.max(1, attempts),
            completedAt: serverTimestamp(),
          });

          await setDoc(doc(db, 'users', uid, 'activityLog', entryId), {
            userId: uid,
            kind: 'daily_challenge',
            itemId: challenge.id,
            title: challenge.title.slice(0, 120),
            subject: challenge.subject,
            xpEarned: xpAwarded,
            accuracy,
            dateKey: todayKey,
            createdAt: serverTimestamp(),
          });

          await updateDoc(doc(db, 'users', uid), {
            totalXp: nextTotalXp,
            currentStreak: nextStreakInfo.currentStreak,
            longestStreak: nextStreakInfo.longestStreak,
            lastActiveDate: nextStreakInfo.lastActiveDate,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, dailyPath);
        }
      }

      return { xpAwarded, newStreak: nextStreakInfo.currentStreak };
    },
    [state, user]
  );

  return (
    <LearnerContext.Provider
      value={{
        state,
        user,
        authReady,
        syncStatus,
        syncError,
        signIn,
        signOut,
        recordLessonCompletion,
        recordDailyCompletion,
        updateProfileSettings,
        setActiveCourse,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
}

export function useLearner(): LearnerContextValue {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used inside LearnerProvider');
  }
  return ctx;
}
