import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Card, Chips, Empty, Meta, ProgressBar, SearchBar, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { courses, getCourse, recordings } from '../data/mockData';
import { colors, formatDuration, spacing } from '../theme';

const SUBJECTS = ['All', ...Array.from(new Set(courses.map((c) => c.subject)))];

export default function RecordingsScreen() {
  const nav = useNavigation();
  const app = useApp();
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
        .filter((r) => `${r.title} ${r.chapter}`.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => +new Date(b.recordedOn) - +new Date(a.recordedOn)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, subject, query, app.bookmarks, app.enrolledCourses, app.enrolledBatches],
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(r) => r.id}
      ListHeaderComponent={
        <View>
          <Segmented options={['My recordings', 'Bookmarked']} value={tab} onChange={setTab} />
          <SearchBar value={query} onChangeText={setQuery} placeholder="Search lectures or chapters" />
          <Chips options={SUBJECTS} value={subject} onChange={setSubject} />
        </View>
      }
      ListEmptyComponent={
        <Empty icon="film-outline" text={tab === 'Bookmarked' ? 'Bookmark lectures to find them quickly' : 'Enroll in a course or batch to unlock its recorded lectures'} />
      }
      renderItem={({ item }) => {
        const course = getCourse(item.courseId);
        const p = app.watchProgress[item.id];
        const pct = p ? p.position / p.duration : 0;
        const bookmarked = app.bookmarks.includes(item.id);
        return (
          <Card onPress={() => nav.navigate('Player', { recordingId: item.id })} style={{ padding: 0, overflow: 'hidden' }}>
            <View style={{ height: 120, backgroundColor: course?.color ?? colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="play-circle" size={54} color="#ffffffdd" />
              <View style={{ position: 'absolute', right: 10, bottom: 10, backgroundColor: '#0008', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{formatDuration(item.durationMin)}</Text>
              </View>
              {pct > 0.95 && (
                <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: colors.success, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>WATCHED</Text>
                </View>
              )}
            </View>
            {pct > 0 && <ProgressBar value={pct} color={colors.danger} />}
            <View style={{ padding: spacing.lg, paddingTop: spacing.md }}>
              <View style={styles.between}>
                <Text style={[styles.title, { flex: 1 }]} numberOfLines={2}>{item.title}</Text>
                <Pressable onPress={() => app.toggleBookmark(item.id)} hitSlop={10} accessibilityLabel="Toggle bookmark">
                  <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={22} color={bookmarked ? colors.primary : colors.muted} />
                </Pressable>
              </View>
              <Text style={styles.subtitle}>{course?.subject} · {item.chapter}</Text>
              <View style={styles.row}>
                <Meta icon="person-outline" text={item.instructor} />
                <Meta icon="calendar-outline" text={new Date(item.recordedOn).toLocaleDateString([], { day: 'numeric', month: 'short' })} />
              </View>
            </View>
          </Card>
        );
      }}
    />
  );
}
