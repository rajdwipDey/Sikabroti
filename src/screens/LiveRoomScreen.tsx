import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { classStatus } from '../data/classStatus';
import { RootStackParamList } from '../navigation/types';
import { useI18n } from '../i18n';
import { colors, palette, sectionColors, spacing } from '../theme';
import { useNow } from '../utils/useNow';

type Props = NativeStackScreenProps<RootStackParamList, 'LiveRoom'>;
const JOIN_WINDOW_MIN = 10; // students can join 10 minutes before start

export default function LiveRoomScreen({ route, navigation }: Props) {
  const { liveClasses, getBatch } = useData();
  const cls = liveClasses.find((c) => c.id === route.params.classId);
  const app = useApp();
  const now = useNow(1000);
  const [joined, setJoined] = useState(false);
  const { t, tc, time, date, countdown } = useI18n();
  if (!cls) return null;

  const batch = getBatch(cls.batchId);
  const status = classStatus(cls, now);
  const enrolled = app.enrolledBatches.includes(cls.batchId);
  const canJoin = enrolled && (status === 'live' || (status === 'upcoming' && new Date(cls.start).getTime() - now <= JOIN_WINDOW_MIN * 60_000));
  const reminded = app.reminders.includes(cls.id);

  const join = async () => {
    try {
      await Linking.openURL(cls.meetingUrl);
      setJoined(true);
    } catch {
      Alert.alert(t('unableToOpen'), t('installPlatform', { platform: cls.platform }));
    }
  };

  const tips = [t('tipHeadphones'), t('tipMute'), t('tipNotebook'), t('tipRecorded')];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ backgroundColor: palette.navy, borderRadius: 20, padding: spacing.xl, alignItems: 'center' }}>
        <Ionicons name={status === 'live' ? 'radio' : status === 'upcoming' ? 'time' : 'checkmark-done'} size={48} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 10, textAlign: 'center' }}>{tc(cls.title)}</Text>
        <Text style={{ color: 'rgba(255, 255, 255, 0.75)', marginTop: 4 }}>{tc(cls.instructor)}</Text>
        <View style={{ marginTop: 12 }}>
          {status === 'live' && <Badge label={t('liveNow')} color={colors.danger} filled />}
          {status === 'upcoming' && (
            <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', textAlign: 'center' }}>{t('startsIn', { when: countdown(cls.start, now) })}</Text>
          )}
          {status === 'completed' && <Badge label={t('classEnded')} color={palette.slate} filled />}
        </View>
      </View>

      <Card style={{ marginTop: spacing.md }}>
        {[
          [t('rowBatch'), batch ? tc(batch.name) : '-'],
          [t('rowDate'), date(cls.start, 'full')],
          [t('rowTime'), `${time(cls.start)} (${t('minutes', { n: cls.durationMin })})`],
          [t('rowPlatform'), cls.platform],
        ].map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 6 }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={[styles.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 }]}>{v}</Text>
          </View>
        ))}
      </Card>

      {!enrolled ? (
        <Button title={t('joinBatchToAttend')} icon="people" onPress={() => navigation.navigate('BatchDetail', { batchId: cls.batchId })} />
      ) : status === 'completed' ? (
        cls.recordingId ? (
          <Button title={t('watchRecording')} icon="play" onPress={() => navigation.replace('Player', { recordingId: cls.recordingId! })} />
        ) : (
          <Text style={[styles.subtitle, { textAlign: 'center' }]}>{t('recordingSoon')}</Text>
        )
      ) : (
        <>
          <Button title={joined ? t('rejoinClass') : t('joinClass')} icon="videocam" variant="success" disabled={!canJoin} onPress={join} />
          {!canJoin && <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 8 }]}>{t('joinUnlocks', { n: JOIN_WINDOW_MIN })}</Text>}
          {status === 'upcoming' && (
            <Button
              title={reminded ? t('reminderSet') : t('remindMe')}
              icon={reminded ? 'notifications' : 'notifications-outline'}
              variant="outline"
              style={{ marginTop: spacing.sm }}
              onPress={() => app.toggleReminder(cls.id)}
            />
          )}
          {joined && <Text style={{ color: colors.success, textAlign: 'center', marginTop: 8, fontWeight: '600' }}>{t('attendanceMarked')}</Text>}
        </>
      )}

      <SectionHeader title={t('beforeYouJoin')} accent={sectionColors.live} />
      <Card>
        {tips.map((t) => (
          <View key={t} style={[styles.row, { paddingVertical: 5 }]}>
            <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
            <Text style={[styles.body, { marginLeft: 8, flex: 1 }]}>{t}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
