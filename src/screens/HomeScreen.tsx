import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Badge, Button, Card, Cover, Meta, PhotoTag, ProgressBar, SectionHeader, styles, VideoThumb } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { classStatus } from '../data/classStatus';
import { useI18n } from '../i18n';
import { StringKey } from '../i18n/strings';
import { CoursesSegment, TabParamList } from '../navigation/types';
import { colors, palette, radius, sectionColors, spacing } from '../theme';
import { useNow } from '../utils/useNow';
import { BatchCard, CourseCard } from './CoursesScreen';

type Shortcut = {
  label: StringKey;
  count: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  screen: keyof TabParamList;
  segment?: CoursesSegment;
};

export default function HomeScreen() {
  const refreshControl = usePullToRefresh();
  const nav = useNavigation();
  const app = useApp();
  const now = useNow();
  const { t, tc, price, duration, date } = useI18n();
  const { student } = useAuth();
  const { batches, courses, documents, getBatch, getCourse, liveClasses, recordings } = useData();

  const openSection = (screen: keyof TabParamList, segment?: CoursesSegment) =>
    screen === 'Courses' ? nav.navigate('Tabs', { screen, params: { segment } }) : nav.navigate('Tabs', { screen });

  const myClasses = liveClasses
    .filter((c) => app.enrolledBatches.includes(c.batchId) && classStatus(c, now) !== 'completed')
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const continueWatching = recordings
    .filter((r) => app.watchProgress[r.id] && app.watchProgress[r.id].position < app.watchProgress[r.id].duration - 5)
    .sort((a, b) => app.watchProgress[b.id].updatedAt - app.watchProgress[a.id].updatedAt);
  const myCourses = courses.filter((c) => app.enrolledCourses.includes(c.id));
  const popularCourses = [...courses].sort((a, b) => b.rating - a.rating);
  const canWatch = (courseId: string, batchId?: string) =>
    app.enrolledCourses.includes(courseId) || (!!batchId && app.enrolledBatches.includes(batchId));
  // Newest first, with videos the student can play ahead of locked ones.
  const recentRecordings = [...recordings].sort(
    (a, b) =>
      Number(canWatch(b.courseId, b.batchId)) - Number(canWatch(a.courseId, a.batchId)) ||
      +new Date(b.recordedOn) - +new Date(a.recordedOn),
  );
  const upcomingCount = liveClasses.filter((c) => classStatus(c, now) !== 'completed').length;

  const shortcuts: Shortcut[] = [
    { label: 'tileCourses', count: t('countAvailable', { n: courses.length }), icon: 'school', color: sectionColors.courses, screen: 'Courses', segment: 'Courses' },
    { label: 'tileBatches', count: t('countOpen', { n: batches.length }), icon: 'people', color: sectionColors.batches, screen: 'Courses', segment: 'Batches' },
    { label: 'tileMyLearning', count: t('countEnrolled', { n: myCourses.length }), icon: 'bookmark', color: sectionColors.learning, screen: 'Courses', segment: 'My Learning' },
    { label: 'tileLive', count: t('countUpcoming', { n: upcomingCount }), icon: 'radio', color: sectionColors.live, screen: 'Live' },
    { label: 'tileRecordings', count: t('countVideos', { n: recordings.length }), icon: 'play-circle', color: sectionColors.recordings, screen: 'Recordings' },
    { label: 'tileDocuments', count: t('countItems', { n: documents.length }), icon: 'document-text', color: sectionColors.documents, screen: 'Documents' },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={refreshControl}>
      <View style={home.hero}>
        {/* Soft decorative circles for a little color and depth. */}
        <View style={[home.bubble, { width: 160, height: 160, right: -40, top: -50, backgroundColor: palette.navy }]} />
        <View style={[home.bubble, { width: 90, height: 90, right: 70, bottom: -40, backgroundColor: palette.maroon }]} />
        <Text style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: 14 }}>{student ? t('hello', { name: student.name.split(' ')[0] }) : t('welcome')}</Text>
        <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 4 }}>{t('keepLearning')}</Text>
        <Text style={{ color: 'rgba(255, 255, 255, 0.85)', marginTop: 6 }}>
          {myClasses.length === 1
            ? t('classesScheduledOne')
            : myClasses.length
              ? t('classesScheduled', { n: myClasses.length })
              : t('noClassesScheduled')}
        </Text>
      </View>

      <SectionHeader title={t('sectionLive')} action={t('seeAll')} accent={sectionColors.live} onAction={() => openSection('Live')} />
      <Carousel accent={sectionColors.live}>
      {myClasses.slice(0, 3).map((c) => {
        const live = classStatus(c, now) === 'live';
        return (
          <Card key={c.id} onPress={() => nav.navigate('LiveRoom', { classId: c.id })}>
            <View style={styles.between}>
              <Badge label={live ? t('liveNow') : t('upcoming')} color={live ? colors.danger : colors.primary} filled={live} />
              <Text style={styles.subtitle}>{c.platform}</Text>
            </View>
            <Text style={[styles.title, { marginTop: 8 }]}>{tc(c.title)}</Text>
            <Text style={styles.subtitle}>{tc(getBatch(c.batchId)?.name)}</Text>
            <View style={[styles.row, { flexWrap: 'wrap' }]}>
              <Meta icon="time-outline" text={date(c.start, 'weekdayTime')} />
              <Meta icon="person-outline" text={tc(c.instructor)} />
            </View>
            {live && <Button title={t('joinNow')} icon="videocam" variant="success" style={{ marginTop: 12 }} onPress={() => nav.navigate('LiveRoom', { classId: c.id })} />}
          </Card>
        );
      })}
      </Carousel>
      {!myClasses.length && (
        <Card>
          <Text style={styles.subtitle}>{t('enrollToSeeClasses')}</Text>
        </Card>
      )}

      <SectionHeader title={t('sectionPopular')} action={t('seeAll')} accent={sectionColors.courses} onAction={() => openSection('Courses', 'Courses')} />
      <Carousel accent={sectionColors.courses}>
        {popularCourses.slice(0, 4).map((c) => (
          <View key={c.id}>
            <CourseCard course={c} enrolled={app.enrolledCourses.includes(c.id)} />
          </View>
        ))}
      </Carousel>

      <SectionHeader title={t('sectionBatches')} action={t('seeAll')} accent={sectionColors.batches} onAction={() => openSection('Courses', 'Batches')} />
      <Carousel accent={sectionColors.batches}>
        {batches.slice(0, 4).map((b) => (
          <View key={b.id}>
            <BatchCard batch={b} enrolled={app.enrolledBatches.includes(b.id)} />
          </View>
        ))}
      </Carousel>

      <SectionHeader title={t('sectionMyLearning')} action={t('seeAll')} accent={sectionColors.learning} onAction={() => openSection('Courses', 'My Learning')} />
      {myCourses.slice(0, 2).map((c) => (
        <Card key={c.id} onPress={() => nav.navigate('CourseDetail', { courseId: c.id })} style={{ padding: spacing.md }}>
          <View style={styles.row}>
            <View style={home.learnThumb}>
              <Cover uri={c.image} fallback={c.color} height={64} rounded />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.title} numberOfLines={2}>{tc(c.title)}</Text>
              <Text style={styles.subtitle}>{tc(c.instructor)} · {t('lessons', { n: c.lessons })}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </View>
        </Card>
      ))}
      {!myCourses.length && (
        <Card onPress={() => openSection('Courses', 'Courses')}>
          <Text style={styles.subtitle}>{t('noCourseYetTap')}</Text>
        </Card>
      )}

      <SectionHeader title={t('sectionRecordings')} action={t('seeAll')} accent={sectionColors.recordings} onAction={() => openSection('Recordings')} />
      <Carousel accent={sectionColors.recordings}>
        {recentRecordings.slice(0, 6).map((r) => {
          const course = getCourse(r.courseId);
          const locked = !canWatch(r.courseId, r.batchId);
          return (
            <Card key={r.id} style={home.mediaItem} onPress={() => nav.navigate('Player', { recordingId: r.id })}>
              <VideoThumb uri={course?.image ?? ''} fallback={course?.color} duration={duration(r.durationMin)} locked={locked} />
              <View style={home.mediaBody}>
                <Text style={[styles.title, home.mediaTitle]} numberOfLines={2}>{tc(r.title)}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{tc(course?.subject)} · {tc(r.chapter)}</Text>
                <Meta icon="person-circle-outline" text={tc(r.instructor)} />
              </View>
            </Card>
          );
        })}
      </Carousel>

      <SectionHeader title={t('sectionMaterials')} action={t('seeAll')} accent={sectionColors.documents} onAction={() => openSection('Documents')} />
      <Carousel accent={sectionColors.documents}>
        {documents.slice(0, 6).map((d) => {
          const owned = app.purchasedDocs.includes(d.id);
          return (
            <Card key={d.id} style={home.mediaItem} onPress={() => nav.navigate('DocumentDetail', { docId: d.id })}>
              <Cover uri={d.image} height={190}>
                <PhotoTag label={tc(d.type)} icon="document-text" />
              </Cover>
              <View style={home.mediaBody}>
                <Text style={[styles.title, home.mediaTitle]} numberOfLines={2}>{tc(d.title)}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{tc(d.author)}</Text>
                <View style={[styles.row, { flexWrap: 'wrap' }]}>
                  <Meta icon="book-outline" text={tc(d.subject)} />
                  <Meta icon="documents-outline" text={t('pages', { n: d.pages })} />
                </View>
                <View style={home.footer}>
                  {owned ? <Badge label={t('purchased')} color={colors.success} /> : <Text style={home.price}>{price(d.price)}</Text>}
                  <Text style={[home.cta, { color: sectionColors.documents }]}>{owned ? t('open') : t('view')} ›</Text>
                </View>
              </View>
            </Card>
          );
        })}
      </Carousel>

      {continueWatching.length > 0 && (
        <>
          <SectionHeader title={t('sectionContinue')} action={t('seeAll')} accent={sectionColors.recordings} onAction={() => openSection('Recordings')} />
          {continueWatching.slice(0, 2).map((r) => {
            const p = app.watchProgress[r.id];
            const course = getCourse(r.courseId);
            return (
              <Card key={r.id} onPress={() => nav.navigate('Player', { recordingId: r.id })} style={{ padding: spacing.md }}>
                <View style={styles.row}>
                  <View style={home.learnThumb}>
                    <VideoThumb uri={course?.image ?? ''} fallback={course?.color} duration={duration(r.durationMin)} height={64} small />
                  </View>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={styles.title} numberOfLines={1}>{tc(r.title)}</Text>
                    <Text style={styles.subtitle}>{tc(course?.subject)} · {tc(r.chapter)}</Text>
                    <ProgressBar value={p.position / p.duration} color={sectionColors.recordings} />
                  </View>
                </View>
              </Card>
            );
          })}
        </>
      )}

      {/* Every section of the app, one tap away. */}
      <SectionHeader title={t('explore')} />
      <View style={home.grid}>
        {shortcuts.map((s) => (
          <Pressable
            key={s.label}
            onPress={() => openSection(s.screen, s.segment)}
            accessibilityRole="button"
            accessibilityLabel={`${t(s.label)}, ${s.count}`}
            style={({ pressed }) => [home.tile, { backgroundColor: `${s.color}0F`, borderColor: `${s.color}33` }, pressed && { opacity: 0.7 }]}
          >
            <View style={[home.tileIcon, { backgroundColor: `${s.color}1F` }]}>
              <Ionicons name={s.icon} size={24} color={s.color} />
            </View>
            <Text style={home.tileLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{t(s.label)}</Text>
            <Text style={home.tileCount} numberOfLines={1}>{s.count}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

/**
 * Swipeable row showing one full-width card at a time. Swipes snap card by card,
 * and dots underneath show which card is in view.
 */
function Carousel({ children, accent = colors.primary }: { children: React.ReactNode; accent?: string }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const items = React.Children.toArray(children);
  const itemWidth = width - spacing.lg * 2;
  const step = itemWidth + spacing.md;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / step);
    if (next !== page) setPage(next);
  };

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        disableIntervalMomentum
        onScroll={onScroll}
        scrollEventThrottle={32}
        style={home.carousel}
        contentContainerStyle={home.carouselContent}
      >
        {items.map((child, i) => (
          <View key={React.isValidElement(child) && child.key != null ? child.key : i} style={{ width: itemWidth }}>
            {child}
          </View>
        ))}
      </ScrollView>
      {items.length > 1 && (
        <View style={home.dots}>
          {items.map((_, i) => (
            <View key={i} style={[home.dot, i === page && { width: 18, backgroundColor: accent }]} />
          ))}
        </View>
      )}
    </View>
  );
}

const home = StyleSheet.create({
  hero: { backgroundColor: colors.primary, borderRadius: 20, padding: spacing.xl, overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, opacity: 0.6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // 3 tiles per row (2 rows for the 6 sections): icon on top, name and count below.
  tile: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.lg,
  },
  tileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  tileLabel: { fontSize: 14, fontWeight: '700', color: colors.text, textAlign: 'center' },
  tileCount: { fontSize: 12, color: colors.muted, marginTop: 3, textAlign: 'center' },
  carousel: { marginHorizontal: -spacing.lg },
  carouselContent: { paddingHorizontal: spacing.lg, gap: spacing.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.xs },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  mediaItem: { padding: 0, overflow: 'hidden' },
  mediaBody: { padding: spacing.lg },
  mediaTitle: { fontSize: 17, minHeight: 44 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  learnThumb: { width: 80 },
  price: { fontSize: 17, fontWeight: '800', color: colors.text },
  cta: { fontSize: 14, fontWeight: '700', color: colors.primary },
});
