import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PageList } from '@/components/exam/page-list';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import type { ExamImage } from '@/data/content';
import { toArabicDigits } from '@/utils/arabic';

type Props = {
  examPages: ExamImage[];
  answerPages: ExamImage[];
  onOpenPage: (set: 'exam' | 'answers', index: number) => void;
  hidden?: boolean;
};

/**
 * «مقارنة» (8c): the exam on top and the answer sheet below, each scrolling on its own, split 50/50.
 * The divider is drawn but not draggable yet (docs/exam-answers-plan.md §3 #7).
 */
export function CompareView({ examPages, answerPages, onOpenPage, hidden }: Props) {
  const insets = useSafeAreaInsets();
  const [examPage, setExamPage] = useState(0);
  const [answerPage, setAnswerPage] = useState(0);

  return (
    <View style={[styles.container, hidden && styles.hidden]}>
      <View style={styles.pane}>
        <PaneLabel label="الامتحان" page={examPage} />
        <PageList
          pages={examPages}
          label="الامتحان"
          emptyMessage="لا توجد صفحات لهذا النموذج بعد."
          compact
          bottomInset={12}
          onVisiblePageChange={setExamPage}
          onOpenPage={(index) => onOpenPage('exam', index)}
        />
      </View>

      <View style={styles.divider} importantForAccessibility="no-hide-descendants">
        <View style={styles.handle} />
      </View>

      <View style={styles.pane}>
        <PaneLabel label="الإجابة" page={answerPage} answers />
        <PageList
          pages={answerPages}
          label="نموذج الإجابة"
          emptyMessage="لا يوجد نموذج إجابة لهذا الامتحان بعد."
          compact
          bottomInset={12 + insets.bottom}
          onVisiblePageChange={setAnswerPage}
          onOpenPage={(index) => onOpenPage('answers', index)}
        />
      </View>
    </View>
  );
}

function PaneLabel({ label, page, answers }: { label: string; page: number; answers?: boolean }) {
  return (
    <View style={styles.label}>
      <Text style={[styles.labelText, answers && styles.labelAnswers]}>{label}</Text>
      <Text style={styles.labelPage}>ص {toArabicDigits(page + 1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  hidden: {
    display: 'none',
  },
  pane: {
    flex: 1,
    minHeight: 0,
  },
  label: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  labelText: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: Fonts.bold,
    color: '#CBD5E1',
  },
  labelAnswers: {
    color: '#6EE7B7',
  },
  labelPage: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: Fonts.bold,
    color: Brand.textMuted,
  },
  divider: {
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111A2E',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Brand.border,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#475569',
  },
});
