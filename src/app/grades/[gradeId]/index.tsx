import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LOAD_ERROR_MESSAGE, LoadingState } from '@/components/empty-state';
import { ListCard } from '@/components/list-card';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { groupByCategory, useCategories, useGrade, useSections, useSubjects } from '@/data/content';
import { useLightStatusBar } from '@/hooks/use-light-status-bar';

export default function GradeScreen() {
  // `section` preselects a section, e.g. the student's own from the home screen shortcut.
  const { gradeId, section: initialSectionId } = useLocalSearchParams<{ gradeId: string; section?: string }>();
  const grade = useGrade(gradeId);
  const sections = useSections(gradeId);
  const [selectedSectionId, setSelectedSectionId] = useState(initialSectionId);
  const section = sections.data.find((s) => s.id === selectedSectionId) ?? sections.data[0];
  const subjects = useSubjects(gradeId, section?.id);
  const categories = useCategories(gradeId, section?.id);
  const insets = useSafeAreaInsets();
  useLightStatusBar();

  if (grade.loading || sections.loading) return <Screen title="" body={<LoadingState tone="dark" />} />;
  if (grade.error || sections.error) {
    return <Screen title="" body={<EmptyState message={LOAD_ERROR_MESSAGE} tone="dark" />} />;
  }
  if (!grade.data) return <Screen title="غير موجود" body={<EmptyState message="هذا الصف غير موجود." tone="dark" />} />;
  if (!section) {
    return (
      <Screen title={grade.data.name} body={<EmptyState message="لا توجد أقسام لهذا الصف بعد." tone="dark" />} />
    );
  }

  const groups = groupByCategory(categories.data, subjects.data);
  const listSections = groups.map((group) => ({ key: group.id, title: group.name, data: group.subjects }));
  const subjectCount = subjects.data.length;

  let body;
  if (subjects.loading || categories.loading) body = <LoadingState tone="dark" />;
  else if (subjects.error || categories.error) body = <EmptyState message={LOAD_ERROR_MESSAGE} tone="dark" />;
  else {
    body = (
      <SectionList
        // Remount per section so the list starts at the top.
        key={section.id}
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}
        sections={listSections}
        keyExtractor={(subject) => subject.id}
        stickySectionHeadersEnabled={false}
        // Render everything up front: SectionList counts a header and footer per section as rows.
        initialNumToRender={subjectCount + listSections.length * 2}
        ListEmptyComponent={<EmptyState message="لا توجد مواد لهذا القسم بعد." tone="dark" />}
        renderSectionHeader={({ section: category }) => (
          <Text style={styles.categoryTitle} accessibilityRole="header">
            {category.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <ListCard
            title={item.name}
            onPress={() =>
              router.push({
                pathname: '/grades/[gradeId]/[sectionId]/[subjectId]',
                params: { gradeId, sectionId: section.id, subjectId: item.id },
              })
            }
          />
        )}
      />
    );
  }

  return (
    <Screen
      title={grade.data.name}
      switcher={
        sections.data.length > 1 && (
          <SegmentedControl
            tone="dark"
            options={sections.data.map((s) => ({ id: s.id, label: s.name }))}
            selectedId={section.id}
            onChange={setSelectedSectionId}
          />
        )
      }
      body={body}
    />
  );
}

function Screen({ title, switcher, body }: { title: string; switcher?: React.ReactNode; body: React.ReactNode }) {
  return (
    <View style={styles.screen}>
      <ScreenHeader title={title}>{switcher}</ScreenHeader>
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
  categoryTitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Fonts.bold,
    color: Brand.link,
  },
});
