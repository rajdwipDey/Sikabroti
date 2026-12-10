import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Meta, ProgressBar, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { classStatus, getBatch, getCourse, liveClasses, recordings } from '../data/mockData';
import { colors, spacing } from '../theme';
import { useNow } from '../utils/useNow';

export default function HomeScreen() {
  const nav = useNavigation();
  const app = useApp();
  const now = useNow();

  const myClasses = liveClasses
    .filter((c) => app.enrolledBatches.includes(c.batchId) && classStatus(c, now) !== 'completed')
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const continueWatching = recordings
    .filter((r) => app.watchProgress[r.id] && app.watchProgress[r.id].position < app.watchProgress[r.id].duration - 5)
    .sort((a, b) => app.watchProgress[b.id].updatedAt - app.watchProgress[a.id].updatedAt);

  const stats = [
    { label: 'Courses', value: app.enrolledCourses.length, icon: 'school' as const, tab: 'Courses' as const },
    { label: 'Batches', value: app.enrolledBatches.length, icon: 'people' as const, tab: 'Courses' as const },
    { label: 'Documents', value: app.purchasedDocs.length, icon: 'document-text' as const, tab: 'Documents' as const },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ backgroundColor: colors.primary, borderRadius: 20, padding: spacing.xl, marginBottom: spacing.md }}>
        <Text style={{ color: '#C7D2FE', fontSize: 14 }}>Welcome back 👋</Text>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 4 }}>Keep learning today</Text>
        <Text style={{ color: '#E0E7FF', marginTop: 6 }}>
          {myClasses.length ? `${myClasses.length} class${myClasses.length > 1 ? 'es' : ''} scheduled for you` : 'No classes scheduled'}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {stats.map((s) => (
          <Card key={s.label} style={{ flex: 1, alignItems: 'center', padding: spacing.md }} onPress={() => nav.navigate('Tabs', { screen: s.tab })}>
            <Ionicons name={s.icon} size={22} color={colors.primary} />
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 4 }}>{s.value}</Text>
            <Text style={styles.subtitle}>{s.label}</Text>
          </Card>
        ))}
      </View>

      <SectionHeader title="Your upcoming classes" action="See all" onAction={() => nav.navigate('Tabs', { screen: 'Live' })} />
      {myClasses.slice(0, 3).map((c) => {
        const live = classStatus(c, now) === 'live';
        return (
          <Card key={c.id} onPress={() => nav.navigate('LiveRoom', { classId: c.id })}>
            <View style={styles.between}>
              <Badge label={live ? '● LIVE NOW' : 'UPCOMING'} color={live ? colors.danger : colors.primary} filled={live} />
              <Text style={styles.subtitle}>{c.platform}</Text>
            </View>
            <Text style={[styles.title, { marginTop: 8 }]}>{c.title}</Text>
            <Text style={styles.subtitle}>{getBatch(c.batchId)?.name}</Text>
            <View style={styles.row}>
              <Meta icon="time-outline" text={new Date(c.start).toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })} />
              <Meta icon="person-outline" text={c.instructor} />
            </View>
            {live && <Button title="Join now" icon="videocam" variant="success" style={{ marginTop: 12 }} onPress={() => nav.navigate('LiveRoom', { classId: c.id })} />}
          </Card>
        );
      })}
      {!myClasses.length && (
        <Card>
          <Text style={styles.subtitle}>Enroll in a batch to see its live classes here.</Text>
        </Card>
      )}

      {continueWatching.length > 0 && (
        <>
          <SectionHeader title="Continue watching" action="All recordings" onAction={() => nav.navigate('Tabs', { screen: 'Recordings' })} />
          {continueWatching.slice(0, 3).map((r) => {
            const p = app.watchProgress[r.id];
            return (
              <Card key={r.id} onPress={() => nav.navigate('Player', { recordingId: r.id })}>
                <View style={styles.row}>
                  <Ionicons name="play-circle" size={36} color={getCourse(r.courseId)?.color ?? colors.primary} />
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={styles.title} numberOfLines={1}>{r.title}</Text>
                    <Text style={styles.subtitle}>{getCourse(r.courseId)?.subject} · {r.chapter}</Text>
                    <ProgressBar value={p.position / p.duration} />
                  </View>
                </View>
              </Card>
            );
          })}
        </>
      )}

      <SectionHeader title="Quick actions" />
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button title="Browse courses" icon="school-outline" variant="outline" style={{ flex: 1 }} onPress={() => nav.navigate('Tabs', { screen: 'Courses' })} />
        <Button title="Buy notes" icon="cart-outline" variant="outline" style={{ flex: 1 }} onPress={() => nav.navigate('Tabs', { screen: 'Documents' })} />
      </View>
    </ScrollView>
  );
}
