import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Badge, Button, Card, Cover, Meta, PhotoTag, ProgressBar, SectionHeader, styles, VideoThumb } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { classStatus } from '../data/classStatus';
import { useI18n } from '../i18n';
import { StringKey } from '../i18n/strings';
import { CoursesSegment, TabParamList } from '../navigation/types';
import { Course } from '../data/types';
import { colors, palette, radius, sectionColors, shadow, spacing, themed } from '../theme';
import { useNow } from '../utils/useNow';
import { BatchCard } from './CoursesScreen';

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
  const hour = new Date(now).getHours();
  const firstName = student?.name.split(' ')[0] ?? '';
  const greeting = t(hour < 12 ? 'goodMorning' : hour < 17 ? 'goodAfternoon' : 'goodEvening', { name: firstName });
  const latestCourses = [...courses].reverse().slice(0, 4);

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
      <LinearGradient colors={[colors.heroStart, colors.heroEnd]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={home.hero}>
        <View style={[home.bubble, { width: 170, height: 170, right: -50, top: -60 }]} />
        <View style={[home.bubble, { width: 90, height: 90, right: 90, bottom: -45 }]} />
        <View style={styles.row}>
          <View style={{ flex: 1, paddingRight: spacing.sm }}>
            <Text style={home.heroGreeting}>{greeting}</Text>
            <Text style={home.heroLine}>{t('heroLine')}</Text>
          </View>
          <Image source={require('../../assets/logo.png')} style={home.heroLogo} />
        </View>
        <Text style={home.heroNote}>
          {myClasses.length === 1
            ? t('classesScheduledOne')
            : myClasses.length
              ? t('classesScheduled', { n: myClasses.length })
              : t('noClassesScheduled')}
        </Text>
        <Pressable
          onPress={() => openSection('Courses', myCourses.length ? 'My Learning' : 'Courses')}
          accessibilityRole="button"
          style={({ pressed }) => [home.heroButton, pressed && { opacity: 0.85 }]}
        >
          <Ionicons name="play" size={16} color="#1A1300" />
          <Text style={home.heroButtonText}>{myCourses.length ? t('continueLearning') : t('browseCourses')}</Text>
        </Pressable>
      </LinearGradient>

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

      {/* Every section of the app, one tap away. */}
      <SectionHeader title={t('explore')} />
      <View style={home.grid}>
        {shortcuts.map((sc) => (
          <Pressable
            key={sc.label}
            onPress={() => openSection(sc.screen, sc.segment)}
            accessibilityRole="button"
            accessibilityLabel={`${t(sc.label)}, ${sc.count}`}
            style={({ pressed }) => [home.tile, pressed && { opacity: 0.7 }]}
          >
            <View style={[home.tileIcon, { backgroundColor: `${sc.color}1F` }]}>
              <Ionicons name={sc.icon} size={20} color={sc.color} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <Text style={home.tileLabel} numberOfLines={1}>{t(sc.label)}</Text>
              <Text style={home.tileCount} numberOfLines={1}>{sc.count}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.muted} />
          </Pressable>
        ))}
      </View>
      <Pressable onPress={() => openSection('Courses', 'Courses')} accessibilityRole="button" style={({ pressed }) => [home.seeAll, pressed && { opacity: 0.7 }]}>
        <Text style={home.seeAllText}>{t('seeAllCourses')}</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </Pressable>

      <SectionHeader title={t('sectionPopular')} action={t('seeAll')} accent={sectionColors.courses} onAction={() => openSection('Courses', 'Courses')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={home.rail} contentContainerStyle={home.railContent}>
        {popularCourses.slice(0, 6).map((c) => (
          <CompactCourseCard key={c.id} course={c} enrolled={app.enrolledCourses.includes(c.id)} />
        ))}
      </ScrollView>

      <SectionHeader title={t('sectionLatest')} action={t('seeAll')} onAction={() => openSection('Courses', 'Courses')} />
      {latestCourses.map((c) => (
        <CourseRow key={c.id} course={c} enrolled={app.enrolledCourses.includes(c.id)} />
      ))}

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

    </ScrollView>
  );
}

/** Small course card for the horizontal "Popular" rail. */
function CompactCourseCard({ course, enrolled }: { course: Course; enrolled: boolean }) {
  const nav = useNavigation();
  const { t, tc, num, price } = useI18n();
  return (
    <Pressable onPress={() => nav.navigate('CourseDetail', { courseId: course.id })} style={({ pressed }) => [home.compact, pressed && { opacity: 0.85 }]}>
      <Cover uri={course.image} fallback={course.color} height={120}>
        <PhotoTag label={tc(course.subject)} />
      </Cover>
      <View style={{ padding: spacing.md }}>
        <Text style={[styles.title, { fontSize: 15, minHeight: 40 }]} numberOfLines={2}>{tc(course.title)}</Text>
        <View style={[styles.between, { marginTop: spacing.sm }]}>
          <View style={styles.row}>
            <Ionicons name="star" size={13} color={colors.gold} />
            <Text style={home.rating}>{num(course.rating.toFixed(1))}</Text>
            <Text style={home.dotSep}>·</Text>
            <Text style={home.small}>{t('lessons', { n: course.lessons })}</Text>
          </View>
        </View>
        <View style={[styles.between, { marginTop: spacing.sm }]}>
          <Text style={home.price}>{price(course.price)}</Text>
          {enrolled ? <Badge label={t('enrolled')} color={colors.success} /> : <Text style={[home.cta, { color: colors.primary }]}>{t('viewCourse')} ›</Text>}
        </View>
      </View>
    </Pressable>
  );
}

/** One line per course: thumbnail, title, price badge and rating. */
function CourseRow({ course, enrolled }: { course: Course; enrolled: boolean }) {
  const nav = useNavigation();
  const { t, tc, num, price } = useI18n();
  return (
    <Card onPress={() => nav.navigate('CourseDetail', { courseId: course.id })} style={{ padding: spacing.sm, marginBottom: spacing.sm }}>
      <View style={styles.row}>
        <View style={home.rowThumb}>
          <Cover uri={course.image} fallback={course.color} height={70} rounded />
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={[styles.title, { fontSize: 15 }]} numberOfLines={2}>{tc(course.title)}</Text>
          <Text style={home.small} numberOfLines={1}>{tc(course.instructor)} · {t('lessons', { n: course.lessons })}</Text>
          <View style={[styles.row, { marginTop: 6, gap: spacing.sm }]}>
            {enrolled ? (
              <Badge label={t('enrolled')} color={colors.success} />
            ) : (
              <Badge label={course.price ? price(course.price) : t('free')} color={course.price ? colors.gold : colors.success} filled={!course.price} />
            )}
            <View style={styles.row}>
              <Ionicons name="star" size={12} color={colors.gold} />
              <Text style={home.rating}>{num(course.rating.toFixed(1))}</Text>
            </View>
          </View>
        </View>
      </View>
    </Card>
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

const home = themed(() => ({
  hero: { borderRadius: radius.xl, padding: spacing.xl, overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.08)' },
  heroGreeting: { color: '#fff', fontSize: 23, fontWeight: '800', letterSpacing: -0.3 },
  heroLine: { color: 'rgba(255, 255, 255, 0.85)', marginTop: 6, fontSize: 14, lineHeight: 20 },
  heroLogo: { width: 76, height: 76 },
  heroNote: { color: 'rgba(255, 255, 255, 0.75)', fontSize: 12, marginTop: spacing.md },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: palette.gold,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  heroButtonText: { color: '#1A1300', fontSize: 15, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // Two tiles per row: icon, name and count, chevron.
  tile: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    ...shadow(),
  },
  tileIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontSize: 14, fontWeight: '700', color: colors.text },
  tileCount: { fontSize: 12, color: colors.muted, marginTop: 2 },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: spacing.md,
    paddingVertical: 13,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  seeAllText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  rail: { marginHorizontal: -spacing.lg },
  railContent: { paddingHorizontal: spacing.lg, gap: spacing.md, paddingBottom: 4 },
  compact: {
    width: 230,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  rowThumb: { width: 108 },
  rating: { fontSize: 12, fontWeight: '700', color: colors.text, marginLeft: 3 },
  dotSep: { color: colors.muted, marginHorizontal: 5 },
  small: { fontSize: 12, color: colors.muted, marginTop: 2 },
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
}));
