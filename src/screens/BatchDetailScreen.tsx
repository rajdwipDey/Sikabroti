import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Meta, ProgressBar, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { classStatus, getBatch, getCourse, liveClasses } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, formatPrice, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'BatchDetail'>;

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

export default function BatchDetailScreen({ route, navigation }: Props) {
  const batch = getBatch(route.params.batchId);
  const app = useApp();
  if (!batch) return null;
  const course = getCourse(batch.courseId)!;
  const enrolled = app.enrolledBatches.includes(batch.id);
  const full = batch.enrolled >= batch.seats;
  const classes = liveClasses.filter((c) => c.batchId === batch.id).sort((a, b) => +new Date(a.start) - +new Date(b.start));

  const join = () => {
    if (batch.fee === 0) {
      app.enrollBatch(batch.id, batch.courseId);
      Alert.alert('Enrolled!', `You have joined ${batch.name}.`);
    } else navigation.navigate('Checkout', { kind: 'batch', id: batch.id });
  };

  const rows: [string, string][] = [
    ['Course', course.title],
    ['Instructor', course.instructor],
    ['Mode', batch.mode],
    ['Schedule', batch.schedule],
    ['Timing', batch.timing],
    ['Starts', fmtDate(batch.startDate)],
    ['Ends', fmtDate(batch.endDate)],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Badge label={course.subject} color={course.color} />
        <Text style={[styles.title, { fontSize: 20, marginTop: 8 }]}>{batch.name}</Text>
        {rows.map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 7, borderBottomWidth: 1, borderColor: colors.border }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={[styles.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 }]}>{v}</Text>
          </View>
        ))}
        <Text style={[styles.subtitle, { marginTop: 12 }]}>{batch.seats - batch.enrolled} of {batch.seats} seats left</Text>
        <ProgressBar value={batch.enrolled / batch.seats} color={full ? colors.danger : colors.success} />
        <View style={[styles.between, { marginTop: spacing.lg }]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{formatPrice(batch.fee)}</Text>
          {enrolled ? (
            <Badge label="✓ ENROLLED" color={colors.success} filled />
          ) : (
            <Button title={full ? 'Batch full' : 'Join batch'} icon="people" disabled={full} onPress={join} />
          )}
        </View>
      </Card>

      <SectionHeader title="Class timetable" />
      {classes.map((c) => {
        const st = classStatus(c);
        const color = st === 'live' ? colors.danger : st === 'upcoming' ? colors.primary : colors.muted;
        return (
          <Card key={c.id} onPress={enrolled ? () => navigation.navigate('LiveRoom', { classId: c.id }) : undefined}>
            <View style={styles.between}>
              <Text style={[styles.title, { flex: 1 }]} numberOfLines={1}>{c.title}</Text>
              <Badge label={st.toUpperCase()} color={color} filled={st === 'live'} />
            </View>
            <View style={styles.row}>
              <Meta icon="calendar-outline" text={new Date(c.start).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} />
              <Meta icon="videocam-outline" text={c.platform} />
            </View>
          </Card>
        );
      })}
      {!classes.length && <Text style={styles.subtitle}>Timetable will be published soon.</Text>}
      {!enrolled && classes.length > 0 && <Text style={[styles.subtitle, { textAlign: 'center' }]}>Join this batch to attend classes.</Text>}
    </ScrollView>
  );
}
