import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { classStatus, getBatch, liveClasses } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, spacing } from '../theme';
import { countdown, useNow } from '../utils/useNow';

type Props = NativeStackScreenProps<RootStackParamList, 'LiveRoom'>;
const JOIN_WINDOW_MIN = 10; // students can join 10 minutes before start

export default function LiveRoomScreen({ route, navigation }: Props) {
  const cls = liveClasses.find((c) => c.id === route.params.classId);
  const app = useApp();
  const now = useNow(1000);
  const [joined, setJoined] = useState(false);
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
      Alert.alert('Unable to open', `Please install ${cls.platform} to join this class.`);
    }
  };

  const tips = ['Use headphones for better audio', 'Keep your mic muted unless asked', 'Keep a notebook ready', 'The class will be recorded and available in Recordings'];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ backgroundColor: '#0F172A', borderRadius: 20, padding: spacing.xl, alignItems: 'center' }}>
        <Ionicons name={status === 'live' ? 'radio' : status === 'upcoming' ? 'time' : 'checkmark-done'} size={48} color={status === 'live' ? colors.danger : '#fff'} />
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 10, textAlign: 'center' }}>{cls.title}</Text>
        <Text style={{ color: '#94A3B8', marginTop: 4 }}>{cls.instructor}</Text>
        <View style={{ marginTop: 12 }}>
          {status === 'live' && <Badge label="● LIVE NOW" color={colors.danger} filled />}
          {status === 'upcoming' && <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>Starts {countdown(cls.start, now)}</Text>}
          {status === 'completed' && <Badge label="CLASS ENDED" color="#94A3B8" filled />}
        </View>
      </View>

      <Card style={{ marginTop: spacing.md }}>
        {[
          ['Batch', batch?.name ?? '-'],
          ['Date', new Date(cls.start).toLocaleDateString([], { dateStyle: 'full' })],
          ['Time', `${new Date(cls.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${cls.durationMin} min)`],
          ['Platform', cls.platform],
        ].map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 6 }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={[styles.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 }]}>{v}</Text>
          </View>
        ))}
      </Card>

      {!enrolled ? (
        <Button title="Join the batch to attend" icon="people" onPress={() => navigation.navigate('BatchDetail', { batchId: cls.batchId })} />
      ) : status === 'completed' ? (
        cls.recordingId ? (
          <Button title="Watch recording" icon="play" onPress={() => navigation.replace('Player', { recordingId: cls.recordingId! })} />
        ) : (
          <Text style={[styles.subtitle, { textAlign: 'center' }]}>The recording will be uploaded shortly.</Text>
        )
      ) : (
        <>
          <Button title={joined ? 'Rejoin class' : 'Join class'} icon="videocam" variant={status === 'live' ? 'danger' : 'primary'} disabled={!canJoin} onPress={join} />
          {!canJoin && <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 8 }]}>The join button unlocks {JOIN_WINDOW_MIN} minutes before class.</Text>}
          {status === 'upcoming' && (
            <Button
              title={reminded ? 'Reminder set' : 'Remind me'}
              icon={reminded ? 'notifications' : 'notifications-outline'}
              variant="outline"
              style={{ marginTop: spacing.sm }}
              onPress={() => app.toggleReminder(cls.id)}
            />
          )}
          {joined && <Text style={{ color: colors.success, textAlign: 'center', marginTop: 8, fontWeight: '600' }}>✓ Attendance marked</Text>}
        </>
      )}

      <SectionHeader title="Before you join" />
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
