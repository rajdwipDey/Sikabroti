import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, Chips, Cover, Empty, Meta, PhotoTag, ProgressBar, SearchBar, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { Batch, Course } from '../data/types';
import { CoursesSegment, TabParamList } from '../navigation/types';
import { useI18n } from '../i18n';
import { colors, sectionColors, spacing, themed } from '../theme';
import { useNow } from '../utils/useNow';
import { usePullToRefresh } from '../hooks/usePullToRefresh';

export default function CoursesScreen() {
  const refreshControl = usePullToRefresh();
  const route = useRoute<RouteProp<TabParamList, 'Courses'>>();
  const requested = route.params?.segment;
  const [tab, setTab] = useState<CoursesSegment>(requested ?? 'Courses');
  // Follow a segment requested via navigation params (e.g. Home's "See all" links).
  const [lastRequested, setLastRequested] = useState(requested);
  if (requested !== lastRequested) {
    setLastRequested(requested);
    if (requested) setTab(requested);
  }
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All');
  const app = useApp();
  const { batches, courses, getCourse } = useData();
  const subjects = useMemo(() => ['All', ...Array.from(new Set(courses.map((c) => c.subject)))], [courses]);
  const { t, tc } = useI18n();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList, 'Courses'>>();

  // A manual choice clears the requested segment, so the same "See all" link works again later.
  const chooseTab = (next: CoursesSegment) => {
    setTab(next);
    if (requested) navigation.setParams({ segment: undefined });
  };

  const filteredCourses = useMemo(
    () =>
      courses.filter(
        (c) =>
          (subject === 'All' || c.subject === subject) &&
          (tab !== 'My Learning' || app.enrolledCourses.includes(c.id)) &&
          `${c.title} ${c.instructor} ${tc(c.title)} ${tc(c.instructor)}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [courses, query, subject, tab, app.enrolledCourses, tc],
  );
  const filteredBatches = useMemo(
    () =>
      batches.filter((b) => {
        const c = getCourse(b.courseId);
        return (subject === 'All' || c?.subject === subject) && `${b.name} ${tc(b.name)}`.toLowerCase().includes(query.toLowerCase());
      }),
    [batches, getCourse, query, subject, tc],
  );

  const header = (
    <View>
      <Segmented
        options={['Courses', 'Batches', 'My Learning']}
        labels={{ Courses: t('segCourses'), Batches: t('segBatches'), 'My Learning': t('segMyLearning') }}
        value={tab}
        onChange={chooseTab}
      />
      <SearchBar value={query} onChangeText={setQuery} placeholder={tab === 'Batches' ? t('searchBatches') : t('searchCourses')} />
      <Chips options={subjects} value={subject} onChange={setSubject} />
    </View>
  );

  if (tab === 'Batches') {
    return (
      <FlatList
        refreshControl={refreshControl}
        style={styles.screen}
        contentContainerStyle={styles.content}
        data={filteredBatches}
        keyExtractor={(b) => b.id}
        ListHeaderComponent={header}
        ListEmptyComponent={<Empty icon="people-outline" text={t('noBatchesMatch')} />}
        renderItem={({ item }) => <BatchCard batch={item} enrolled={app.enrolledBatches.includes(item.id)} />}
      />
    );
  }

  return (
    <FlatList
      refreshControl={refreshControl}
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={filteredCourses}
      keyExtractor={(c) => c.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<Empty icon="school-outline" text={tab === 'My Learning' ? t('notEnrolledAny') : t('noCoursesFound')} />}
      renderItem={({ item }) => <CourseCard course={item} enrolled={app.enrolledCourses.includes(item.id)} />}
    />
  );
}

export function CourseCard({ course, enrolled }: { course: Course; enrolled: boolean }) {
  const nav = useNavigation();
  const { t, tc, num, price } = useI18n();
  return (
    <Card onPress={() => nav.navigate('CourseDetail', { courseId: course.id })} style={card.shell}>
      <Cover uri={course.image} fallback={course.color} height={190}>
        <View style={styles.between}>
          <PhotoTag label={tc(course.subject)} />
          {enrolled && <Badge label={t('enrolled')} color={colors.success} filled />}
        </View>
        <PhotoTag label={num(course.rating.toFixed(1))} icon="star" />
      </Cover>
      <View style={card.body}>
        <Text style={[styles.title, card.title]} numberOfLines={2}>{tc(course.title)}</Text>
        <Meta icon="person-circle-outline" text={tc(course.instructor)} />
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <Meta icon="layers-outline" text={t('lessons', { n: course.lessons })} />
          <Meta icon="time-outline" text={t('hours', { n: course.durationHours })} />
          <Meta icon="bar-chart-outline" text={tc(course.level)} />
        </View>
        <View style={card.footer}>
          <Text style={card.price}>{price(course.price)}</Text>
          <Text style={[card.cta, { color: sectionColors.courses }]}>{enrolled ? t('continue') : t('viewCourse')} ›</Text>
        </View>
      </View>
    </Card>
  );
}

export function BatchCard({ batch, enrolled }: { batch: Batch; enrolled: boolean }) {
  const nav = useNavigation();
  const now = useNow();
  const { t, tc, price } = useI18n();
  const { getCourse } = useData();
  const course = getCourse(batch.courseId);
  const full = batch.enrolled >= batch.seats;
  const started = new Date(batch.startDate).getTime() < now;
  const seatsLeft = batch.seats - batch.enrolled;
  return (
    <Card onPress={() => nav.navigate('BatchDetail', { batchId: batch.id })} style={card.shell}>
      <Cover uri={batch.image} fallback={course?.color} height={170}>
        <View style={styles.between}>
          <View style={[styles.row, { gap: 6 }]}>
            <PhotoTag label={tc(batch.mode)} />
            <Badge label={started ? t('ongoing') : t('startsSoon')} color={started ? colors.success : colors.accent} filled />
          </View>
          {enrolled && <Badge label={t('enrolled')} color={colors.success} filled />}
        </View>
      </Cover>
      <View style={card.body}>
        <Text style={[styles.title, card.title]} numberOfLines={2}>{tc(batch.name)}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>{tc(course?.title)}</Text>
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <Meta icon="calendar-outline" text={tc(batch.schedule)} />
          <Meta icon="time-outline" text={tc(batch.timing)} />
        </View>
        <ProgressBar value={batch.enrolled / batch.seats} color={full ? colors.danger : colors.success} />
        <Text style={[styles.subtitle, { marginTop: 4 }]}>
          {full ? t('batchFull') : t('seatsLeft', { left: seatsLeft, total: batch.seats })}
        </Text>
        <View style={card.footer}>
          <Text style={card.price}>{price(batch.fee)}</Text>
          <Text style={[card.cta, { color: sectionColors.batches }]}>{t('viewBatch')} ›</Text>
        </View>
      </View>
    </Card>
  );
}

const card = themed(() => ({
  shell: { padding: 0, overflow: 'hidden' },
  body: { padding: spacing.lg, paddingTop: spacing.md },
  title: { minHeight: 44, marginBottom: 2 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  price: { fontSize: 18, fontWeight: '800', color: colors.text },
  cta: { fontSize: 14, fontWeight: '700', color: colors.primary },
}));
