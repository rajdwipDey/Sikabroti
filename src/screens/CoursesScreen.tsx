import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Badge, Card, Chips, Empty, Meta, ProgressBar, SearchBar, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { batches, courses, getCourse } from '../data/mockData';
import { Batch, Course } from '../data/types';
import { colors, formatPrice, spacing } from '../theme';

const SUBJECTS = ['All', ...Array.from(new Set(courses.map((c) => c.subject)))];

export default function CoursesScreen() {
  const [tab, setTab] = useState<'Courses' | 'Batches' | 'My Learning'>('Courses');
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All');
  const app = useApp();

  const filteredCourses = useMemo(
    () =>
      courses.filter(
        (c) =>
          (subject === 'All' || c.subject === subject) &&
          (tab !== 'My Learning' || app.enrolledCourses.includes(c.id)) &&
          `${c.title} ${c.instructor}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, subject, tab, app.enrolledCourses],
  );
  const filteredBatches = useMemo(
    () =>
      batches.filter((b) => {
        const c = getCourse(b.courseId);
        return (subject === 'All' || c?.subject === subject) && b.name.toLowerCase().includes(query.toLowerCase());
      }),
    [query, subject],
  );

  const header = (
    <View>
      <Segmented options={['Courses', 'Batches', 'My Learning']} value={tab} onChange={setTab} />
      <SearchBar value={query} onChangeText={setQuery} placeholder={tab === 'Batches' ? 'Search batches' : 'Search courses or teachers'} />
      <Chips options={SUBJECTS} value={subject} onChange={setSubject} />
    </View>
  );

  if (tab === 'Batches') {
    return (
      <FlatList
        style={styles.screen}
        contentContainerStyle={styles.content}
        data={filteredBatches}
        keyExtractor={(b) => b.id}
        ListHeaderComponent={header}
        ListEmptyComponent={<Empty icon="people-outline" text="No batches match your search" />}
        renderItem={({ item }) => <BatchCard batch={item} enrolled={app.enrolledBatches.includes(item.id)} />}
      />
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={filteredCourses}
      keyExtractor={(c) => c.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<Empty icon="school-outline" text={tab === 'My Learning' ? 'You have not enrolled in any course yet' : 'No courses found'} />}
      renderItem={({ item }) => <CourseCard course={item} enrolled={app.enrolledCourses.includes(item.id)} />}
    />
  );
}

export function CourseCard({ course, enrolled }: { course: Course; enrolled: boolean }) {
  const nav = useNavigation();
  return (
    <Card onPress={() => nav.navigate('CourseDetail', { courseId: course.id })} style={{ padding: 0, overflow: 'hidden' }}>
      <View style={{ height: 6, backgroundColor: course.color }} />
      <View style={{ padding: spacing.lg }}>
        <View style={styles.between}>
          <Badge label={course.subject} color={course.color} />
          {enrolled ? <Badge label="ENROLLED" color={colors.success} /> : <Text style={{ fontWeight: '800', color: colors.text }}>{formatPrice(course.price)}</Text>}
        </View>
        <Text style={[styles.title, { marginTop: 8 }]}>{course.title}</Text>
        <Text style={styles.subtitle}>{course.instructor}</Text>
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <Meta icon="star" text={course.rating.toFixed(1)} />
          <Meta icon="layers-outline" text={`${course.lessons} lessons`} />
          <Meta icon="time-outline" text={`${course.durationHours} hrs`} />
          <Meta icon="bar-chart-outline" text={course.level} />
        </View>
      </View>
    </Card>
  );
}

export function BatchCard({ batch, enrolled }: { batch: Batch; enrolled: boolean }) {
  const nav = useNavigation();
  const course = getCourse(batch.courseId);
  const full = batch.enrolled >= batch.seats;
  const started = new Date(batch.startDate).getTime() < Date.now();
  return (
    <Card onPress={() => nav.navigate('BatchDetail', { batchId: batch.id })}>
      <View style={styles.between}>
        <View style={[styles.row, { gap: 6 }]}>
          <Badge label={batch.mode} color={course?.color} />
          <Badge label={started ? 'ONGOING' : 'STARTS SOON'} color={started ? colors.success : colors.accent} />
        </View>
        {enrolled ? <Badge label="ENROLLED" color={colors.success} filled /> : full ? <Badge label="FULL" color={colors.danger} /> : null}
      </View>
      <Text style={[styles.title, { marginTop: 8 }]}>{batch.name}</Text>
      <Text style={styles.subtitle}>{course?.title}</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Meta icon="calendar-outline" text={batch.schedule} />
        <Meta icon="time-outline" text={batch.timing} />
      </View>
      <View style={[styles.between, { marginTop: 10 }]}>
        <Text style={styles.subtitle}>{batch.enrolled}/{batch.seats} seats filled</Text>
        <Text style={{ fontWeight: '800', color: colors.text }}>{formatPrice(batch.fee)}</Text>
      </View>
      <ProgressBar value={batch.enrolled / batch.seats} color={full ? colors.danger : colors.success} />
    </Card>
  );
}
