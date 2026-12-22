import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useData } from './DataContext';

type Progress = Record<string, { position: number; duration: number; updatedAt: number }>;

/** Kept on this device only. */
type LocalState = {
  reminders: string[];
  watchProgress: Progress;
  bookmarks: string[];
};

const emptyLocal: LocalState = { reminders: [], watchProgress: {}, bookmarks: [] };

type Result = Awaited<ReturnType<ReturnType<typeof useAuth>['enroll']>>;

type Ctx = LocalState & {
  ready: boolean;
  /** From the server: what the signed-in student is enrolled in / has bought. */
  enrolledCourses: string[];
  enrolledBatches: string[];
  purchasedDocs: string[];
  enrollCourse: (id: string) => Promise<Result>;
  enrollBatch: (id: string) => Promise<Result>;
  purchaseDoc: (id: string) => Promise<Result>;
  toggleReminder: (id: string) => void;
  toggleBookmark: (id: string) => void;
  saveProgress: (id: string, position: number, duration: number) => void;
  /** Clears this device's reminders, bookmarks and watch progress. */
  reset: () => void;
};

const storageKeyFor = (studentId: string) => `sikabroti-state-v2-${studentId}`;
const AppContext = createContext<Ctx | null>(null);

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/**
 * Enrollments (from the server) plus reminders, bookmarks and progress (on this device) for one
 * signed-in student. Give it `key={studentId}` so switching students starts from a fresh state.
 */
export function AppProvider({ studentId, children }: { studentId: string; children: React.ReactNode }) {
  const { student, enroll } = useAuth();
  const { refresh } = useData();
  const storageKey = storageKeyFor(studentId);
  const [local, setLocal] = useState<LocalState>(emptyLocal);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((raw) => raw && setLocal({ ...emptyLocal, ...JSON.parse(raw) }))
      .finally(() => setReady(true));
  }, [storageKey]);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(storageKey, JSON.stringify(local)).catch(() => {});
  }, [local, ready, storageKey]);

  const enrollCourse = useCallback((id: string) => enroll('course', id), [enroll]);
  const enrollBatch = useCallback(
    async (id: string) => {
      const res = await enroll('batch', id);
      if (res.ok) refresh().catch(() => {}); // seat count changed
      return res;
    },
    [enroll, refresh],
  );
  const purchaseDoc = useCallback((id: string) => enroll('document', id), [enroll]);
  const toggleReminder = useCallback((id: string) => setLocal((s) => ({ ...s, reminders: toggle(s.reminders, id) })), []);
  const toggleBookmark = useCallback((id: string) => setLocal((s) => ({ ...s, bookmarks: toggle(s.bookmarks, id) })), []);
  const saveProgress = useCallback(
    (id: string, position: number, duration: number) =>
      setLocal((s) => ({ ...s, watchProgress: { ...s.watchProgress, [id]: { position, duration, updatedAt: Date.now() } } })),
    [],
  );
  const reset = useCallback(() => setLocal(emptyLocal), []);

  const enrolledCourses = student?.enrolledCourses;
  const enrolledBatches = student?.enrolledBatches;
  const purchasedDocs = student?.purchasedDocs;
  const value = useMemo(
    () => ({
      ...local,
      ready,
      enrolledCourses: enrolledCourses ?? [],
      enrolledBatches: enrolledBatches ?? [],
      purchasedDocs: purchasedDocs ?? [],
      enrollCourse,
      enrollBatch,
      purchaseDoc,
      toggleReminder,
      toggleBookmark,
      saveProgress,
      reset,
    }),
    [local, ready, enrolledCourses, enrolledBatches, purchasedDocs, enrollCourse, enrollBatch, purchaseDoc, toggleReminder, toggleBookmark, saveProgress, reset],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
