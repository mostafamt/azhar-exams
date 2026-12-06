import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LOAD_ERROR_MESSAGE, LoadingState } from '@/components/empty-state';
import { ListCard } from '@/components/list-card';
import { ScreenHeader } from '@/components/screen-header';
import { Brand } from '@/constants/colors';
import { examTitle, hasAnswers, useExams, useGrade, useSubject } from '@/data/content';
import { useLightStatusBar } from '@/hooks/use-light-status-bar';
import { toArabicDigits } from '@/utils/arabic';

export default function SubjectScreen() {
  const { gradeId, sectionId, subjectId } = useLocalSearchParams<{
    gradeId: string;
    sectionId: string;
    subjectId: string;
  }>();
  const grade = useGrade(gradeId);
  const subject = useSubject(gradeId, sectionId, subjectId);
  const exams = useExams(gradeId, sectionId, subjectId);
  const insets = useSafeAreaInsets();
  useLightStatusBar();

  let title = '';
  let body;
  if (subject.loading || exams.loading) body = <LoadingState tone="dark" />;
  else if (subject.error || exams.error) body = <EmptyState message={LOAD_ERROR_MESSAGE} tone="dark" />;
  else if (!subject.data) {
    title = 'غير موجود';
    body = <EmptyState message="هذه المادة غير موجودة." tone="dark" />;
  } else {
    title = subject.data.name;
    body = (
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}
        data={exams.data}
        keyExtractor={(exam) => exam.id}
        ListEmptyComponent={<EmptyState message="لا توجد نماذج لهذه المادة بعد." tone="dark" />}
        renderItem={({ item }) => {
          const images = item.images ?? [];
          return (
            <ListCard
              title={examTitle(item)}
              subtitle={`${toArabicDigits(images.length)} صفحة${hasAnswers(item) ? ' · مع نموذج الإجابة' : ''}`}
              thumbnail={images[0]?.thumbUrl ?? images[0]?.url}
              onPress={() =>
                router.push({
                  pathname: '/grades/[gradeId]/[sectionId]/[subjectId]/[examId]',
                  params: { gradeId, sectionId, subjectId, examId: item.id },
                })
              }
            />
          );
        }}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title={title} subtitle={grade.data?.name} />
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
