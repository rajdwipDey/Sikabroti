import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import { Badge, Button, Card, Empty, Meta, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { ClassStatus, classStatus } from '../data/classStatus';
import { LiveClass } from '../data/types';
import { useI18n } from '../i18n';
import { colors, sectionColors, spacing } from '../theme';
import { useNow } from '../utils/useNow';

/** Days between today and the given date (0 = today, 1 = tomorrow, -1 = yesterday). */
const dayOffset = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  return Math.round((new Date(d.toDateString()).getTime() - new Date(today.toDateString()).getTime()) / 86_400_000);
};

export default function LiveClassesScreen() {
  const refreshControl = usePullToRefresh();
  const app = useApp();
  const { liveClasses } = useData();
  const now = useNow();
  const { t, date } = useI18n();
  const [tab, setTab] = useState<'Upcoming' | 'Completed'>('Upcoming');
  const [scope, setScope] = useState<'My batches' | 'All'>('My batches');

  const sections = useMemo(() => {
    const list = liveClasses
      .filter((c) => scope === 'All' || app.enrolledBatches.includes(c.batchId))
      .filter((c) => (tab === 'Completed' ? classStatus(c, now) === 'completed' : classStatus(c, now) !== 'completed'))
      .sort((a, b) => (tab === 'Completed' ? -1 : 1) * (+new Date(a.start) - +new Date(b.start)));
    const dayLabel = (iso: string) => {
      const diff = dayOffset(iso);
      if (diff === 0) return t('today');
      if (diff === 1) return t('tomorrow');
      if (diff === -1) return t('yesterday');
      return date(iso, 'weekdayDayMonth');
    };
    const groups: Record<string, LiveClass[]> = {};
    list.forEach((c) => (groups[dayLabel(c.start)] ??= []).push(c));
    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, [liveClasses, tab, scope, now, app.enrolledBatches, t, date]);

  return (
    <SectionList
      refreshControl={refreshControl}
      style={styles.screen}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(c) => c.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View>
          <Segmented options={['Upcoming', 'Completed']} labels={{ Upcoming: t('segUpcoming'), Completed: t('segCompleted') }} value={tab} onChange={setTab} />
          <Segmented options={['My batches', 'All']} labels={{ 'My batches': t('segMyBatches'), All: t('segAll') }} value={scope} onChange={setScope} />
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={[styles.sectionTitle, { fontSize: 15, marginVertical: spacing.sm, color: sectionColors.live }]}>{section.title}</Text>
      )}
      ListEmptyComponent={<Empty icon="videocam-off-outline" text={tab === 'Upcoming' ? t('noUpcoming') : t('noCompleted')} />}
      renderItem={({ item }) => <LiveClassCard item={item} status={classStatus(item, now)} now={now} />}
    />
  );
}

function LiveClassCard({ item, status, now }: { item: LiveClass; status: ClassStatus; now: number }) {
  const nav = useNavigation();
  const app = useApp();
  const { getBatch } = useData();
  const { t, tc, time, countdown } = useI18n();
  const reminded = app.reminders.includes(item.id);
  const enrolled = app.enrolledBatches.includes(item.batchId);
  const color = status === 'live' ? colors.danger : status === 'upcoming' ? colors.primary : colors.muted;

  return (
    <Card onPress={() => nav.navigate('LiveRoom', { classId: item.id })}>
      <View style={styles.between}>
        <Badge
          label={status === 'live' ? t('liveNow') : status === 'upcoming' ? t('startsIn', { when: countdown(item.start, now) }).toUpperCase() : t('statusCompleted')}
          color={color}
          filled={status === 'live'}
        />
        {status === 'upcoming' && enrolled && (
          <Pressable onPress={() => app.toggleReminder(item.id)} hitSlop={10} accessibilityLabel={t('toggleReminder')}>
            <Ionicons name={reminded ? 'notifications' : 'notifications-outline'} size={22} color={reminded ? colors.accent : colors.muted} />
          </Pressable>
        )}
      </View>
      <Text style={[styles.title, { marginTop: 8 }]}>{tc(item.title)}</Text>
      <Text style={styles.subtitle}>{tc(getBatch(item.batchId)?.name)}</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Meta icon="time-outline" text={`${time(item.start)} · ${t('minutes', { n: item.durationMin })}`} />
        <Meta icon="person-outline" text={tc(item.instructor)} />
        <Meta icon="videocam-outline" text={item.platform} />
      </View>
      {status === 'live' && enrolled && (
        <Button title={t('joinClass')} icon="videocam" variant="success" style={{ marginTop: 12 }} onPress={() => nav.navigate('LiveRoom', { classId: item.id })} />
      )}
      {status === 'completed' && item.recordingId && (
        <Button title={t('watchRecording')} icon="play" variant="outline" style={{ marginTop: 12 }} onPress={() => nav.navigate('Player', { recordingId: item.recordingId! })} />
      )}
      {!enrolled && <Text style={[styles.subtitle, { marginTop: 8, color: colors.accent }]}>{t('joinToAttend')}</Text>}
    </Card>
  );
}
