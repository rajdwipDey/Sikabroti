import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Meta, ProgressBar, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { classStatus } from '../data/classStatus';
import { RootStackParamList } from '../navigation/types';
import { useAuthErrorText } from './auth/AuthForm';
import { notify } from '../utils/notify';
import { useI18n } from '../i18n';
import { colors, sectionColors, spacing } from '../theme';
import { usePullToRefresh } from '../hooks/usePullToRefresh';

type Props = NativeStackScreenProps<RootStackParamList, 'BatchDetail'>;

export default function BatchDetailScreen({ route, navigation }: Props) {
  const refreshControl = usePullToRefresh();
  const { getBatch, getCourse, liveClasses } = useData();
  const batch = getBatch(route.params.batchId);
  const app = useApp();
  const { t, tc, price, date } = useI18n();
  const errorText = useAuthErrorText();
  if (!batch) return null;
  const course = getCourse(batch.courseId)!;
  const enrolled = app.enrolledBatches.includes(batch.id);
  const full = batch.enrolled >= batch.seats;
  const classes = liveClasses.filter((c) => c.batchId === batch.id).sort((a, b) => +new Date(a.start) - +new Date(b.start));

  const join = async () => {
    if (batch.fee > 0) return navigation.navigate('Checkout', { kind: 'batch', id: batch.id });
    const res = await app.enrollBatch(batch.id);
    if (res.ok) notify(t('enrolledTitle'), t('enrolledBody', { name: tc(batch.name) }));
    else notify(t('enrollFailed'), errorText(res.error));
  };

  const rows: [string, string][] = [
    [t('rowCourse'), tc(course.title)],
    [t('rowInstructor'), tc(course.instructor)],
    [t('rowMode'), tc(batch.mode)],
    [t('rowSchedule'), tc(batch.schedule)],
    [t('rowTiming'), tc(batch.timing)],
    [t('rowStarts'), date(batch.startDate, 'dayMonthYear')],
    [t('rowEnds'), date(batch.endDate, 'dayMonthYear')],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={refreshControl}>
      <Card>
        <Badge label={tc(course.subject)} color={course.color} />
        <Text style={[styles.title, { fontSize: 20, marginTop: 8 }]}>{tc(batch.name)}</Text>
        {rows.map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 7, borderBottomWidth: 1, borderColor: colors.border }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={[styles.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 }]}>{v}</Text>
          </View>
        ))}
        <Text style={[styles.subtitle, { marginTop: 12 }]}>{t('seatsLeft', { left: batch.seats - batch.enrolled, total: batch.seats })}</Text>
        <ProgressBar value={batch.enrolled / batch.seats} color={full ? colors.danger : colors.success} />
        <View style={[styles.between, { marginTop: spacing.lg }]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{price(batch.fee)}</Text>
          {enrolled ? (
            <Badge label={t('enrolled')} color={colors.success} filled />
          ) : (
            <Button title={full ? t('batchFull') : t('joinBatch')} icon="people" disabled={full} onPress={join} />
          )}
        </View>
      </Card>

      <SectionHeader title={t('classTimetable')} accent={sectionColors.batches} />
      {classes.map((c) => {
        const st = classStatus(c);
        const color = st === 'live' ? colors.danger : st === 'upcoming' ? colors.primary : colors.muted;
        const stLabel = st === 'live' ? t('statusLive') : st === 'upcoming' ? t('statusUpcoming') : t('statusCompleted');
        return (
          <Card key={c.id} onPress={enrolled ? () => navigation.navigate('LiveRoom', { classId: c.id }) : undefined}>
            <View style={styles.between}>
              <Text style={[styles.title, { flex: 1 }]} numberOfLines={1}>{tc(c.title)}</Text>
              <Badge label={stLabel} color={color} filled={st === 'live'} />
            </View>
            <View style={styles.row}>
              <Meta icon="calendar-outline" text={date(c.start, 'dateTime')} />
              <Meta icon="videocam-outline" text={c.platform} />
            </View>
          </Card>
        );
      })}
      {!classes.length && <Text style={styles.subtitle}>{t('timetableSoon')}</Text>}
      {!enrolled && classes.length > 0 && <Text style={[styles.subtitle, { textAlign: 'center' }]}>{t('joinToAttend')}</Text>}
    </ScrollView>
  );
}
