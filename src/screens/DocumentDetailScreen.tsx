import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Badge, Button, Card, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { documents } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, formatPrice, spacing } from '../theme';
import { docIcon } from './DocumentsScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentDetail'>;

export default function DocumentDetailScreen({ route, navigation }: Props) {
  const doc = documents.find((d) => d.id === route.params.docId);
  const app = useApp();
  if (!doc) return null;
  const owned = app.purchasedDocs.includes(doc.id);

  const buy = () => (doc.price === 0 ? app.purchaseDoc(doc.id) : navigation.navigate('Checkout', { kind: 'document', id: doc.id }));

  const facts: [string, string][] = [
    ['Type', doc.type],
    ['Subject', doc.subject],
    ['Author', doc.author],
    ['Pages', String(doc.pages)],
    ['File size', `${doc.sizeMb} MB`],
    ['Format', 'PDF'],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
        <View style={{ width: 120, height: 150, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={docIcon[doc.type]} size={52} color="#fff" />
        </View>
        <Text style={[styles.title, { fontSize: 20, textAlign: 'center', marginTop: spacing.lg }]}>{doc.title}</Text>
        <View style={{ marginTop: 8 }}>{owned ? <Badge label="IN YOUR LIBRARY" color={colors.success} filled /> : <Badge label={formatPrice(doc.price)} />}</View>
      </View>

      <Card>
        <Text style={styles.body}>{doc.description}</Text>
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
        <Button title="Open / Download PDF" icon="download-outline" variant="success" onPress={() => Linking.openURL(doc.url)} />
      ) : (
        <Button title={doc.price ? `Buy for ${formatPrice(doc.price)}` : 'Get for free'} icon="cart" onPress={buy} />
      )}
    </ScrollView>
  );
}
