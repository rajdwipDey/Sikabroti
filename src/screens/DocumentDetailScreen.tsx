import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, Cover, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RootStackParamList } from '../navigation/types';
import { useAuthErrorText } from './auth/AuthForm';
import { notify } from '../utils/notify';
import { useI18n } from '../i18n';
import { colors, spacing } from '../theme';
import { docIcon } from './DocumentsScreen';
import { usePullToRefresh } from '../hooks/usePullToRefresh';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentDetail'>;

export default function DocumentDetailScreen({ route, navigation }: Props) {
  const refreshControl = usePullToRefresh();
  const { getDocument } = useData();
  const doc = getDocument(route.params.docId);
  const app = useApp();
  const { t, tc, num, price } = useI18n();
  const errorText = useAuthErrorText();
  if (!doc) return null;
  const owned = app.purchasedDocs.includes(doc.id);

  const buy = async () => {
    if (doc.price > 0) return navigation.navigate('Checkout', { kind: 'document', id: doc.id });
    const res = await app.purchaseDoc(doc.id);
    if (!res.ok) notify(t('enrollFailed'), errorText(res.error));
  };

  const facts: [string, string][] = [
    [t('rowType'), tc(doc.type)],
    [t('rowSubject'), tc(doc.subject)],
    [t('rowAuthor'), tc(doc.author)],
    [t('rowPages'), num(doc.pages)],
    [t('rowFileSize'), t('megabytes', { n: doc.sizeMb })],
    [t('rowFormat'), 'PDF'],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={refreshControl}>
      <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <View style={{ width: 140 }}>
          <Cover uri={doc.image} fallback={colors.primary} height={180} rounded shade>
            <View />
            <View style={{ alignSelf: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 8 }}>
              <Ionicons name={docIcon[doc.type]} size={28} color={colors.primary} />
            </View>
          </Cover>
        </View>
        <Text style={[styles.title, { fontSize: 20, textAlign: 'center', marginTop: spacing.lg }]}>{tc(doc.title)}</Text>
        <View style={{ marginTop: 8 }}>{owned ? <Badge label={t('inLibrary')} color={colors.success} filled /> : <Badge label={price(doc.price)} />}</View>
      </View>

      <Card>
        <Text style={styles.body}>{tc(doc.description)}</Text>
      </Card>
      <Card>
        {facts.map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 6 }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={[styles.body, { fontWeight: '600' }]}>{v}</Text>
          </View>
        ))}
      </Card>

      {owned ? (
        <Button title={t('openPdf')} icon="download-outline" variant="success" onPress={() => Linking.openURL(doc.url)} />
      ) : (
        <Button title={doc.price ? t('buyFor', { price: price(doc.price) }) : t('getFree')} icon="cart" onPress={buy} />
      )}
    </ScrollView>
  );
}
