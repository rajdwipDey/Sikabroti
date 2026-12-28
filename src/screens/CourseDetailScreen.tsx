import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Meta, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RootStackParamList } from '../navigation/types';
import { useAuthErrorText } from './auth/AuthForm';
import { notify } from '../utils/notify';
import { useI18n } from '../i18n';
import { colors, sectionColors, spacing } from '../theme';
import { BatchCard } from './CoursesScreen';
import { usePullToRefresh } from '../hooks/usePullToRefresh';

type Props = NativeStackScreenProps<RootStackParamList, 'CourseDetail'>;

export default function CourseDetailScreen({ route, navigation }: Props) {
  const refreshControl = usePullToRefresh();
  const { batches, getCourse, recordings } = useData();
  const course = getCourse(route.params.courseId);
  const app = useApp();
  const { t, tc, num, price, duration } = useI18n();
  const errorText = useAuthErrorText();
  if (!course) return null;
  const enrolled = app.enrolledCourses.includes(course.id);
  const courseBatches = batches.filter((b) => b.courseId === course.id);
  const courseRecordings = recordings.filter((r) => r.courseId === course.id);

  const enroll = async () => {
    if (course.price > 0) return navigation.navigate('Checkout', { kind: 'course', id: course.id });
    const res = await app.enrollCourse(course.id);
    if (!res.ok) notify(t('enrollFailed'), errorText(res.error));
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={refreshControl}>
      <View style={{ backgroundColor: course.color, borderRadius: 20, padding: spacing.xl }}>
        <Badge label={tc(course.subject).toUpperCase()} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 10 }}>{tc(course.title)}</Text>
        <Text style={{ color: '#ffffffcc', marginTop: 4 }}>{t('byInstructor', { name: tc(course.instructor) })}</Text>
        <View style={[styles.row, { marginTop: 10, gap: 14, flexWrap: 'wrap' }]}>
          <Text style={{ color: '#fff' }}>⭐ {num(course.rating)}</Text>
          <Text style={{ color: '#fff' }}>{t('lessons', { n: course.lessons })}</Text>
          <Text style={{ color: '#fff' }}>{t('hours', { n: course.durationHours })}</Text>
          <Text style={{ color: '#fff' }}>{tc(course.level)}</Text>
        </View>
      </View>

      <Card style={{ marginTop: spacing.md }}>
        <Text style={styles.body}>{tc(course.description)}</Text>
        <View style={[styles.between, { marginTop: spacing.lg }]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{price(course.price)}</Text>
          {enrolled ? (
            <Badge label={t('enrolled')} color={colors.success} filled />
          ) : (
            <Button title={course.price ? t('buyCourse') : t('enrollFree')} icon="cart" onPress={enroll} />
          )}
        </View>
      </Card>

      <SectionHeader title={t('syllabus')} accent={course.color} />
      <Card>
        {course.syllabus.map((s, i) => (
          <View key={s} style={[styles.row, { paddingVertical: 8, borderBottomWidth: i < course.syllabus.length - 1 ? 1 : 0, borderColor: colors.border }]}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{num(i + 1)}</Text>
            </View>
            <Text style={[styles.body, { marginLeft: 10, flex: 1 }]}>{tc(s)}</Text>
          </View>
        ))}
      </Card>

      <SectionHeader title={t('batchesCount', { n: courseBatches.length })} accent={sectionColors.batches} />
      {courseBatches.map((b) => (
        <BatchCard key={b.id} batch={b} enrolled={app.enrolledBatches.includes(b.id)} />
      ))}

      <SectionHeader title={t('recordedLectures', { n: courseRecordings.length })} accent={sectionColors.recordings} />
      {courseRecordings.map((r) => (
        <Card key={r.id} onPress={() => (enrolled ? navigation.navigate('Player', { recordingId: r.id }) : enroll())}>
          <View style={styles.row}>
            <Ionicons name={enrolled ? 'play-circle' : 'lock-closed'} size={30} color={enrolled ? course.color : colors.muted} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.title} numberOfLines={1}>{tc(r.title)}</Text>
              <View style={[styles.row, { flexWrap: 'wrap' }]}>
                <Meta icon="bookmark-outline" text={tc(r.chapter)} />
                <Meta icon="time-outline" text={duration(r.durationMin)} />
              </View>
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
