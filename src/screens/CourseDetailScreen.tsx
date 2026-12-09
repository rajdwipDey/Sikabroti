import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Meta, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { batches, getCourse, recordings } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, formatDuration, formatPrice, spacing } from '../theme';
import { BatchCard } from './CoursesScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'CourseDetail'>;

export default function CourseDetailScreen({ route, navigation }: Props) {
  const course = getCourse(route.params.courseId);
  const app = useApp();
  if (!course) return null;
  const enrolled = app.enrolledCourses.includes(course.id);
  const courseBatches = batches.filter((b) => b.courseId === course.id);
  const courseRecordings = recordings.filter((r) => r.courseId === course.id);

  const enroll = () => {
    if (course.price === 0) app.enrollCourse(course.id);
    else navigation.navigate('Checkout', { kind: 'course', id: course.id });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ backgroundColor: course.color, borderRadius: 20, padding: spacing.xl }}>
        <Badge label={course.subject.toUpperCase()} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 10 }}>{course.title}</Text>
        <Text style={{ color: '#ffffffcc', marginTop: 4 }}>by {course.instructor}</Text>
        <View style={[styles.row, { marginTop: 10, gap: 14 }]}>
          <Text style={{ color: '#fff' }}>⭐ {course.rating}</Text>
          <Text style={{ color: '#fff' }}>{course.lessons} lessons</Text>
          <Text style={{ color: '#fff' }}>{course.durationHours} hrs</Text>
          <Text style={{ color: '#fff' }}>{course.level}</Text>
        </View>
      </View>

      <Card style={{ marginTop: spacing.md }}>
        <Text style={styles.body}>{course.description}</Text>
        <View style={[styles.between, { marginTop: spacing.lg }]}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{formatPrice(course.price)}</Text>
          {enrolled ? (
            <Badge label="✓ ENROLLED" color={colors.success} filled />
          ) : (
            <Button title={course.price ? 'Buy course' : 'Enroll free'} icon="cart" onPress={enroll} />
          )}
        </View>
      </Card>

      <SectionHeader title="Syllabus" />
      <Card>
        {course.syllabus.map((s, i) => (
          <View key={s} style={[styles.row, { paddingVertical: 8, borderBottomWidth: i < course.syllabus.length - 1 ? 1 : 0, borderColor: colors.border }]}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{i + 1}</Text>
            </View>
            <Text style={[styles.body, { marginLeft: 10 }]}>{s}</Text>
          </View>
        ))}
      </Card>

      <SectionHeader title={`Batches (${courseBatches.length})`} />
      {courseBatches.map((b) => (
        <BatchCard key={b.id} batch={b} enrolled={app.enrolledBatches.includes(b.id)} />
      ))}

      <SectionHeader title={`Recorded lectures (${courseRecordings.length})`} />
      {courseRecordings.map((r) => (
        <Card key={r.id} onPress={() => (enrolled ? navigation.navigate('Player', { recordingId: r.id }) : enroll())}>
          <View style={styles.row}>
            <Ionicons name={enrolled ? 'play-circle' : 'lock-closed'} size={30} color={enrolled ? course.color : colors.muted} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.title} numberOfLines={1}>{r.title}</Text>
              <View style={styles.row}>
                <Meta icon="bookmark-outline" text={r.chapter} />
                <Meta icon="time-outline" text={formatDuration(r.durationMin)} />
              </View>
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}
