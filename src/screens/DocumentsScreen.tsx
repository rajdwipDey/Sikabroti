import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Badge, Card, Chips, Empty, Meta, SearchBar, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { documents } from '../data/mockData';
import { DocumentItem } from '../data/types';
import { colors, formatPrice, spacing } from '../theme';

const TYPES = ['All', 'Notes', 'E-Book', 'Question Bank', 'Test Series', 'Solutions'];
export const docIcon: Record<DocumentItem['type'], keyof typeof Ionicons.glyphMap> = {
  Notes: 'reader-outline',
  'E-Book': 'book-outline',
  'Question Bank': 'help-circle-outline',
  'Test Series': 'clipboard-outline',
  Solutions: 'checkmark-done-outline',
};

export default function DocumentsScreen() {
  const nav = useNavigation();
  const app = useApp();
  const [tab, setTab] = useState<'Store' | 'My Library'>('Store');
  const [type, setType] = useState('All');
  const [query, setQuery] = useState('');

  const data = useMemo(
    () =>
      documents.filter(
        (d) =>
          (tab === 'Store' || app.purchasedDocs.includes(d.id)) &&
          (type === 'All' || d.type === type) &&
          `${d.title} ${d.subject}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [tab, type, query, app.purchasedDocs],
  );

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(d) => d.id}
      ListHeaderComponent={
        <View>
          <Segmented options={['Store', 'My Library']} value={tab} onChange={setTab} />
          <SearchBar value={query} onChangeText={setQuery} placeholder="Search notes, e-books, tests" />
          <Chips options={TYPES} value={type} onChange={setType} />
        </View>
      }
      ListEmptyComponent={<Empty icon="document-outline" text={tab === 'My Library' ? 'Documents you buy will appear here' : 'No documents found'} />}
      renderItem={({ item }) => {
        const owned = app.purchasedDocs.includes(item.id);
        return (
          <Card onPress={() => nav.navigate('DocumentDetail', { docId: item.id })}>
            <View style={styles.row}>
              <View style={{ width: 52, height: 64, borderRadius: 8, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={docIcon[item.type]} size={26} color={colors.primary} />
                <Text style={{ fontSize: 9, fontWeight: '800', color: colors.primary, marginTop: 2 }}>PDF</Text>
              </View>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.type} · {item.subject}</Text>
                <View style={styles.row}>
                  <Meta icon="documents-outline" text={`${item.pages} pages`} />
                  <Meta icon="cloud-download-outline" text={`${item.sizeMb} MB`} />
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                {owned ? <Badge label="OWNED" color={colors.success} /> : <Text style={{ fontWeight: '800', color: colors.text }}>{formatPrice(item.price)}</Text>}
              </View>
            </View>
          </Card>
        );
      }}
    />
  );
}
