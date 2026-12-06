import { router } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LOAD_ERROR_MESSAGE, LoadingState } from '@/components/empty-state';
import { ListCard } from '@/components/list-card';
import { ScreenHeader } from '@/components/screen-header';
import { Brand } from '@/constants/colors';
import { useGrades } from '@/data/content';
import { useLightStatusBar } from '@/hooks/use-light-status-bar';

export default function GradesScreen() {
  const grades = useGrades();
  const insets = useSafeAreaInsets();
  useLightStatusBar();

  let body;
  if (grades.loading) body = <LoadingState tone="dark" />;
  else if (grades.error) body = <EmptyState message={LOAD_ERROR_MESSAGE} tone="dark" />;
  else {
    body = (
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}
        data={grades.data}
        keyExtractor={(grade) => grade.id}
        ListEmptyComponent={<EmptyState message="لا توجد صفوف بعد." tone="dark" />}
        renderItem={({ item }) => (
          <ListCard
            title={item.name}
            onPress={() => router.push({ pathname: '/grades/[gradeId]', params: { gradeId: item.id } })}
          />
        )}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="الصفوف" />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  list: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
  },
});
