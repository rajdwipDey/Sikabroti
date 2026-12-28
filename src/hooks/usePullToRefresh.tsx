import React, { useCallback, useState } from 'react';
import { RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useI18n } from '../i18n';
import { colors } from '../theme';
import { notify } from '../utils/notify';

/**
 * Pull down to refresh: reloads courses, batches, classes, recordings and documents, and the student's
 * enrollments and purchases. Pass the result as `refreshControl` to a ScrollView / FlatList / SectionList.
 */
export function usePullToRefresh() {
  const { refresh } = useData();
  const { reloadStudent } = useAuth();
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const [data] = await Promise.allSettled([refresh(), reloadStudent()]);
    setRefreshing(false);
    if (data.status === 'rejected') notify(t('errNetwork'));
  }, [refresh, reloadStudent, t]);

  return <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />;
}
