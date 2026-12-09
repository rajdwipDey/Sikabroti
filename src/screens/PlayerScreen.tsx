import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, Meta, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { getCourse, getRecording, recordings } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, formatDuration, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Player'>;
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

export default function PlayerScreen({ route, navigation }: Props) {
  const rec = getRecording(route.params.recordingId)!;
  const app = useApp();
  const course = getCourse(rec.courseId);
  const saved = app.watchProgress[rec.id];
  const [speed, setSpeed] = useState(1);
  const [notes, setNotes] = useState<{ t: number; text: string }[]>([]);
  const [draft, setDraft] = useState('');
  const resumed = useRef(false);
  const accessible = app.enrolledCourses.includes(rec.courseId) || (!!rec.batchId && app.enrolledBatches.includes(rec.batchId));

  const player = useVideoPlayer(rec.videoUrl, (p) => {
    p.timeUpdateEventInterval = 5;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });

  // Resume from last saved position once the video is ready.
  useEffect(() => {
    if (status === 'readyToPlay' && !resumed.current) {
      resumed.current = true;
      if (saved && saved.position < saved.duration - 5) player.currentTime = saved.position;
    }
  }, [status, player, saved]);

  // Persist watch progress every few seconds and when leaving the screen.
  useEffect(() => {
    const sub = player.addListener('timeUpdate', ({ currentTime }) => {
      if (player.duration > 0) app.saveProgress(rec.id, currentTime, player.duration);
    });
    return () => {
      sub.remove();
    };
  }, [player, rec.id, app.saveProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    player.playbackRate = speed;
  }, [speed, player]);

  useEffect(() => navigation.setOptions({ title: course?.subject ?? 'Recording' }), [navigation, course]);

  if (!accessible) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center', padding: spacing.xl }]}>
        <Ionicons name="lock-closed" size={56} color={colors.muted} />
        <Text style={[styles.title, { marginTop: 12 }]}>This recording is locked</Text>
        <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 6 }]}>Enroll in the course or batch to watch it.</Text>
        <Button title="View course" style={{ marginTop: spacing.lg }} onPress={() => navigation.replace('CourseDetail', { courseId: rec.courseId })} />
      </View>
    );
  }

  const upNext = recordings.filter((r) => r.courseId === rec.courseId && r.id !== rec.id);
  const bookmarked = app.bookmarks.includes(rec.id);

  return (
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
      <VideoView player={player} style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' }} allowsPictureInPicture nativeControls />

      <View style={styles.content}>
        <View style={[styles.row, { justifyContent: 'center', gap: spacing.xl, marginBottom: spacing.md }]}>
          <Pressable onPress={() => player.seekBy(-10)} accessibilityLabel="Back 10 seconds">
            <Ionicons name="play-back" size={28} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => (isPlaying ? player.pause() : player.play())} accessibilityLabel={isPlaying ? 'Pause' : 'Play'}>
            <Ionicons name={isPlaying ? 'pause-circle' : 'play-circle'} size={52} color={colors.primary} />
          </Pressable>
          <Pressable onPress={() => player.seekBy(10)} accessibilityLabel="Forward 10 seconds">
            <Ionicons name="play-forward" size={28} color={colors.text} />
          </Pressable>
        </View>

        <View style={[styles.row, { justifyContent: 'center', gap: 6 }]}>
          {SPEEDS.map((s) => (
            <Pressable key={s} onPress={() => setSpeed(s)} style={[styles.chip, speed === s && styles.chipActive]}>
              <Text style={[styles.chipText, speed === s && { color: '#fff' }]}>{s}x</Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.between, { marginTop: spacing.lg }]}>
          <Text style={[styles.title, { fontSize: 18, flex: 1 }]}>{rec.title}</Text>
          <Pressable onPress={() => app.toggleBookmark(rec.id)} hitSlop={10}>
            <Ionicons name={bookmarked ? 'bookmark' : 'bookmark-outline'} size={24} color={colors.primary} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>{course?.title}</Text>
        <View style={[styles.row, { flexWrap: 'wrap' }]}>
          <Meta icon="person-outline" text={rec.instructor} />
          <Meta icon="bookmark-outline" text={rec.chapter} />
          <Meta icon="calendar-outline" text={new Date(rec.recordedOn).toLocaleDateString()} />
        </View>

        <SectionHeader title="My notes" />
        <View style={[styles.row, { gap: spacing.sm }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Add a note at current time"
            placeholderTextColor={colors.muted}
            style={[styles.search, { flex: 1, marginBottom: 0, paddingVertical: 10, color: colors.text }]}
          />
          <Button
            title="Add"
            onPress={() => {
              if (!draft.trim()) return;
              setNotes((n) => [...n, { t: player.currentTime, text: draft.trim() }].sort((a, b) => a.t - b.t));
              setDraft('');
            }}
          />
        </View>
        {notes.map((n, i) => (
          <Pressable key={i} onPress={() => (player.currentTime = n.t)} style={[styles.row, { paddingVertical: 8 }]}>
            <View style={{ backgroundColor: colors.primaryLight, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 }}>
              <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>{fmt(n.t)}</Text>
            </View>
            <Text style={[styles.body, { marginLeft: 8, flex: 1 }]}>{n.text}</Text>
          </Pressable>
        ))}

        {upNext.length > 0 && <SectionHeader title="Up next" />}
        {upNext.map((r) => (
          <Card key={r.id} onPress={() => navigation.replace('Player', { recordingId: r.id })}>
            <View style={styles.row}>
              <Ionicons name="play-circle" size={30} color={course?.color} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={styles.title} numberOfLines={1}>{r.title}</Text>
                <Text style={styles.subtitle}>{r.chapter} · {formatDuration(r.durationMin)}</Text>
              </View>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
