import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Badge, Card, Chips, Cover, Empty, Meta, SearchBar, Segmented, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { usePullToRefresh } from '../hooks/usePullToRefresh';
import { DocumentItem } from '../data/types';
import { useI18n } from '../i18n';
import { colors, spacing } from '../theme';

const TYPES = ['All', 'Notes', 'E-Book', 'Question Bank', 'Test Series', 'Solutions'];
export const docIcon: Record<DocumentItem['type'], keyof typeof Ionicons.glyphMap> = {
  Notes: 'reader-outline',
  'E-Book': 'book-outline',
  'Question Bank': 'help-circle-outline',
  'Test Series': 'clipboard-outline',
  Solutions: 'checkmark-done-outline',
};

export default function DocumentsScreen() {
  const refreshControl = usePullToRefresh();
  const nav = useNavigation();
  const app = useApp();
  const { documents } = useData();
  const { t, tc, price } = useI18n();
  const [tab, setTab] = useState<'Store' | 'My Library'>('Store');
  const [type, setType] = useState('All');
  const [query, setQuery] = useState('');

  const data = useMemo(
    () =>
      documents.filter(
        (d) =>
          (tab === 'Store' || app.purchasedDocs.includes(d.id)) &&
          (type === 'All' || d.type === type) &&
          `${d.title} ${d.subject} ${tc(d.title)} ${tc(d.subject)}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [documents, tab, type, query, app.purchasedDocs, tc],
  );

  return (
    <FlatList
      refreshControl={refreshControl}
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(d) => d.id}
      ListHeaderComponent={
        <View>
          <Segmented options={['Store', 'My Library']} labels={{ Store: t('segStore'), 'My Library': t('segMyLibrary') }} value={tab} onChange={setTab} />
          <SearchBar value={query} onChangeText={setQuery} placeholder={t('searchDocs')} />
          <Chips options={TYPES} value={type} onChange={setType} />
        </View>
      }
      ListEmptyComponent={<Empty icon="document-outline" text={tab === 'My Library' ? t('libraryEmpty') : t('noDocsFound')} />}
      renderItem={({ item }) => {
        const owned = app.purchasedDocs.includes(item.id);
        return (
          <Card onPress={() => nav.navigate('DocumentDetail', { docId: item.id })}>
            <View style={styles.row}>
              <View style={{ width: 72 }}>
                <Cover uri={item.image} height={90} rounded shade>
                  <View />
                  <View style={{ alignSelf: 'center', backgroundColor: '#fff', borderRadius: 6, padding: 4 }}>
                    <Ionicons name={docIcon[item.type]} size={18} color={colors.primary} />
                  </View>
                </Cover>
              </View>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={styles.title} numberOfLines={2}>{tc(item.title)}</Text>
                <Text style={styles.subtitle}>{tc(item.type)} · {tc(item.subject)}</Text>
                <View style={[styles.row, { flexWrap: 'wrap' }]}>
                  <Meta icon="documents-outline" text={t('pages', { n: item.pages })} />
                  <Meta icon="cloud-download-outline" text={t('megabytes', { n: item.sizeMb })} />
                </View>
              </View>
              <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                {owned ? <Badge label={t('owned')} color={colors.success} /> : <Text style={{ fontWeight: '800', color: colors.text }}>{price(item.price)}</Text>}
              </View>
            </View>
          </Card>
        );
      }}
    />
  );
}
