import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { Badge, Button, Card, Empty, Meta, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { ClassStatus, classStatus, getBatch, liveClasses } from '../data/mockData';
import { LiveClass } from '../data/types';
import { colors, spacing } from '../theme';
import { countdown, useNow } from '../utils/useNow';

const dayLabel = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  const diff = Math.round((new Date(d.toDateString()).getTime() - new Date(today.toDateString()).getTime()) / 86_400_000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' });
};

export default function LiveClassesScreen() {
  const app = useApp();
  const now = useNow();
  const [tab, setTab] = useState<'Upcoming' | 'Completed'>('Upcoming');
  const [scope, setScope] = useState<'My batches' | 'All'>('My batches');

  const sections = useMemo(() => {
    const list = liveClasses
      .filter((c) => scope === 'All' || app.enrolledBatches.includes(c.batchId))
      .filter((c) => (tab === 'Completed' ? classStatus(c, now) === 'completed' : classStatus(c, now) !== 'completed'))
      .sort((a, b) => (tab === 'Completed' ? -1 : 1) * (+new Date(a.start) - +new Date(b.start)));
    const groups: Record<string, LiveClass[]> = {};
    list.forEach((c) => (groups[dayLabel(c.start)] ??= []).push(c));
    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, [tab, scope, now, app.enrolledBatches]);

  return (
    <SectionList
      style={styles.screen}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(c) => c.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View>
          <Segmented options={['Upcoming', 'Completed']} value={tab} onChange={setTab} />
          <Segmented options={['My batches', 'All']} value={scope} onChange={setScope} />
        </View>
      }
      renderSectionHeader={({ section }) => <Text style={[styles.sectionTitle, { fontSize: 15, marginVertical: spacing.sm }]}>{section.title}</Text>}
      ListEmptyComponent={<Empty icon="videocam-off-outline" text={tab === 'Upcoming' ? 'No upcoming classes' : 'No completed classes yet'} />}
      renderItem={({ item }) => <LiveClassCard item={item} status={classStatus(item, now)} now={now} />}
    />
  );
}

function LiveClassCard({ item, status, now }: { item: LiveClass; status: ClassStatus; now: number }) {
  const nav = useNavigation();
  const app = useApp();
  const reminded = app.reminders.includes(item.id);
  const enrolled = app.enrolledBatches.includes(item.batchId);
  const color = status === 'live' ? colors.danger : status === 'upcoming' ? colors.primary : colors.muted;

  return (
    <Card onPress={() => nav.navigate('LiveRoom', { classId: item.id })}>
      <View style={styles.between}>
        <Badge label={status === 'live' ? '● LIVE NOW' : status === 'upcoming' ? `STARTS ${countdown(item.start, now).toUpperCase()}` : 'COMPLETED'} color={color} filled={status === 'live'} />
        {status === 'upcoming' && enrolled && (
          <Pressable onPress={() => app.toggleReminder(item.id)} hitSlop={10} accessibilityLabel="Toggle reminder">
            <Ionicons name={reminded ? 'notifications' : 'notifications-outline'} size={22} color={reminded ? colors.accent : colors.muted} />
          </Pressable>
        )}
      </View>
      <Text style={[styles.title, { marginTop: 8 }]}>{item.title}</Text>
      <Text style={styles.subtitle}>{getBatch(item.batchId)?.name}</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Meta icon="time-outline" text={`${new Date(item.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${item.durationMin} min`} />
        <Meta icon="person-outline" text={item.instructor} />
        <Meta icon="videocam-outline" text={item.platform} />
      </View>
      {status === 'live' && enrolled && (
        <Button title="Join class" icon="videocam" variant="success" style={{ marginTop: 12 }} onPress={() => nav.navigate('LiveRoom', { classId: item.id })} />
      )}
      {status === 'completed' && item.recordingId && (
        <Button title="Watch recording" icon="play" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.navigate('Player', { recordingId: item.recordingId! })} />
      )}
      {!enrolled && <Text style={[styles.subtitle, { marginTop: 8, color: colors.accent }]}>Join this batch to attend</Text>}
    </Card>
  );
}
