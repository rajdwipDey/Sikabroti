import { Ionicons } from '@expo/vector-icons';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';
import { api, API_URL } from '../api/client';
import { Button } from '../components/ui';
import { Batch, Course, DocumentItem, LiveClass, Recording } from '../data/types';
import { useI18n } from '../i18n';
import { colors, spacing } from '../theme';

/** Courses, batches, documents, live classes and recordings, loaded from the backend. */
type Data = {
  courses: Course[];
  batches: Batch[];
  documents: DocumentItem[];
  liveClasses: LiveClass[];
  recordings: Recording[];
};

type Ctx = Data & {
  getCourse: (id: string) => Course | undefined;
  getBatch: (id: string) => Batch | undefined;
  getRecording: (id: string) => Recording | undefined;
  getDocument: (id: string) => DocumentItem | undefined;
  /** Reload everything from the server (e.g. after enrolling, or pull-to-refresh). */
  refresh: () => Promise<void>;
};

const DataContext = createContext<Ctx | null>(null);

async function fetchAll(): Promise<Data> {
  const [courses, batches, documents, liveClasses, recordings] = await Promise.all([
    api<Course[]>('/courses?limit=500'),
    api<Batch[]>('/batches?limit=500'),
    api<DocumentItem[]>('/documents?limit=500'),
    api<LiveClass[]>('/live-classes?limit=500'),
    api<Recording[]>('/recordings?limit=500'),
  ]);
  // Content of unpublished courses stays hidden too.
  const visible = new Set(courses.map((c) => c.id));
  return {
    courses: courses.map((c) => ({ ...c, syllabus: c.syllabus ?? [] })),
    batches: batches.filter((b) => visible.has(b.courseId)),
    documents,
    liveClasses,
    recordings: recordings.filter((r) => visible.has(r.courseId)),
  };
}

/**
 * Loads the catalogue once the student is signed in, shows a spinner while loading and a
 * retry screen if the server can't be reached. Refreshes when the app comes back to the foreground.
 */
export function DataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  // Bumping this reloads everything (retry button, app back in the foreground).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchAll()
      .then((d) => {
        if (!alive) return;
        setData(d);
        setFailed(false);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setReloadKey((k) => k + 1));
    return () => sub.remove();
  }, []);

  /** For callers that want to wait for fresh data (e.g. after enrolling in a batch). */
  const refresh = useCallback(async () => {
    setData(await fetchAll());
    setFailed(false);
  }, []);

  const value = useMemo<Ctx | null>(() => {
    if (!data) return null;
    const byId = <T extends { id: string }>(list: T[]) => {
      const map = new Map(list.map((x) => [x.id, x]));
      return (id: string) => map.get(id);
    };
    return {
      ...data,
      getCourse: byId(data.courses),
      getBatch: byId(data.batches),
      getRecording: byId(data.recordings),
      getDocument: byId(data.documents),
      refresh,
    };
  }, [data, refresh]);

  if (!value) return <LoadingOrError failed={failed} onRetry={() => { setFailed(false); setReloadKey((k) => k + 1); }} />;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

function LoadingOrError({ failed, onRetry }: { failed: boolean; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: spacing.xl }}>
      {failed ? (
        <>
          <Ionicons name="cloud-offline-outline" size={56} color={colors.muted} />
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginTop: spacing.md, textAlign: 'center' }}>{t('serverUnreachable')}</Text>
          <Text style={{ color: colors.muted, marginTop: 6, textAlign: 'center' }}>{t('serverUnreachableHelp')}</Text>
          {__DEV__ && <Text style={{ color: colors.muted, marginTop: 6, fontSize: 12 }}>{API_URL}</Text>}
          <Button title={t('retry')} icon="refresh" style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} onPress={onRetry} />
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} />
      )}
    </View>
  );
}

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
};
