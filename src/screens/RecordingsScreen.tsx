import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Card, Chips, Empty, Meta, ProgressBar, SearchBar, Segmented, styles, VideoThumb } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { useI18n } from '../i18n';
import { colors, sectionColors, spacing } from '../theme';

export default function RecordingsScreen() {
  const refreshControl = usePullToRefresh();
  const nav = useNavigation();
  const app = useApp();
  const { courses, getCourse, recordings } = useData();
  const subjects = useMemo(() => ['All', ...Array.from(new Set(courses.map((c) => c.subject)))], [courses]);
  const { t, tc, duration, date } = useI18n();
  const [tab, setTab] = useState<'My recordings' | 'Bookmarked'>('My recordings');
  const [subject, setSubject] = useState('All');
  const [query, setQuery] = useState('');

  const accessible = (courseId: string, batchId?: string) =>
    app.enrolledCourses.includes(courseId) || (!!batchId && app.enrolledBatches.includes(batchId));

  const data = useMemo(
    () =>
      recordings
        .filter((r) => accessible(r.courseId, r.batchId))
        .filter((r) => tab === 'My recordings' || app.bookmarks.includes(r.id))
        .filter((r) => subject === 'All' || getCourse(r.courseId)?.subject === subject)
        .filter((r) => `${r.title} ${r.chapter} ${tc(r.title)} ${tc(r.chapter)}`.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => +new Date(b.recordedOn) - +new Date(a.recordedOn)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recordings, getCourse, tab, subject, query, app.bookmarks, app.enrolledCourses, app.enrolledBatches, tc],
  );

  return (
    <FlatList
      refreshControl={refreshControl}
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(r) => r.id}
      ListHeaderComponent={
        <View>
          <Segmented options={['My recordings', 'Bookmarked']} labels={{ 'My recordings': t('segMyRecordings'), Bookmarked: t('segBookmarked') }} value={tab} onChange={setTab} />
          <SearchBar value={query} onChangeText={setQuery} placeholder={t('searchLectures')} />
          <Chips options={subjects} value={subject} onChange={setSubject} />
        </View>
      }
      ListEmptyComponent={
        <Empty icon="film-outline" text={tab === 'Bookmarked' ? t('bookmarkEmpty') : t('recordingsLocked')} />
      }
      renderItem={({ item }) => {
        const course = getCourse(item.courseId);
        const p = app.watchProgress[item.id];
        const pct = p ? p.position / p.duration : 0;
        const bookmarked = app.bookmarks.includes(item.id);
        return (
          <Card onPress={() => nav.navigate('Player', { recordingId: item.id })} style={{ padding: 0, overflow: 'hidden' }}>
            <View>
              <VideoThumb uri={course?.image ?? ''} fallback={course?.color} duration={duration(item.durationMin)} height={170} />
              {pct > 0.95 && (
                <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: colors.success, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{t('watched')}</Text>
                </View>
              )}
            </View>
            {pct > 0 && <ProgressBar value={pct} color={sectionColors.recordings} />}
            <View style={{ padding: spacing.lg, paddingTop: spacing.md }}>
              <View style={styles.between}>
                <Text style={[styles.title, { flex: 1 }]} numberOfLines={2}>{tc(item.title)}</Text>
                <Pressable onPress={() => app.toggleBookmark(item.id)} hitSlop={10} accessibilityLabel={t('toggleBookmark')}>
                  <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={22} color={bookmarked ? colors.primary : colors.muted} />
                </Pressable>
              </View>
              <Text style={styles.subtitle}>{tc(course?.subject)} · {tc(item.chapter)}</Text>
              <View style={[styles.row, { flexWrap: 'wrap' }]}>
                <Meta icon="person-outline" text={tc(item.instructor)} />
                <Meta icon="calendar-outline" text={date(item.recordedOn, 'dayMonth')} />
              </View>
            </View>
          </Card>
        );
      }}
    />
  );
}
