import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type Progress = Record<string, { position: number; duration: number; updatedAt: number }>;

type State = {
  enrolledCourses: string[];
  enrolledBatches: string[];
  purchasedDocs: string[];
  reminders: string[];
  watchProgress: Progress;
  bookmarks: string[];
};

const initial: State = {
  enrolledCourses: ['c4'],
  enrolledBatches: ['b1', 'b5'],
  purchasedDocs: ['d3'],
  reminders: [],
  watchProgress: {},
  bookmarks: [],
};

type Ctx = State & {
  ready: boolean;
  enrollCourse: (id: string) => void;
  enrollBatch: (id: string, courseId: string) => void;
  purchaseDoc: (id: string) => void;
  toggleReminder: (id: string) => void;
  toggleBookmark: (id: string) => void;
  saveProgress: (id: string, position: number, duration: number) => void;
  reset: () => void;
};

const STORAGE_KEY = 'teaching-portal-state-v1';
const AppContext = createContext<Ctx | null>(null);

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const add = (list: string[], id: string) => (list.includes(id) ? list : [...list, id]);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setState({ ...initial, ...JSON.parse(raw) }))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const enrollCourse = useCallback((id: string) => setState((s) => ({ ...s, enrolledCourses: add(s.enrolledCourses, id) })), []);
  const enrollBatch = useCallback(
    (id: string, courseId: string) =>
      setState((s) => ({ ...s, enrolledBatches: add(s.enrolledBatches, id), enrolledCourses: add(s.enrolledCourses, courseId) })),
    [],
  );
  const purchaseDoc = useCallback((id: string) => setState((s) => ({ ...s, purchasedDocs: add(s.purchasedDocs, id) })), []);
  const toggleReminder = useCallback((id: string) => setState((s) => ({ ...s, reminders: toggle(s.reminders, id) })), []);
  const toggleBookmark = useCallback((id: string) => setState((s) => ({ ...s, bookmarks: toggle(s.bookmarks, id) })), []);
  const saveProgress = useCallback(
    (id: string, position: number, duration: number) =>
      setState((s) => ({ ...s, watchProgress: { ...s.watchProgress, [id]: { position, duration, updatedAt: Date.now() } } })),
    [],
  );
  const reset = useCallback(() => setState(initial), []);

  const value = useMemo(
    () => ({ ...state, ready, enrollCourse, enrollBatch, purchaseDoc, toggleReminder, toggleBookmark, saveProgress, reset }),
    [state, ready, enrollCourse, enrollBatch, purchaseDoc, toggleReminder, toggleBookmark, saveProgress, reset],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
