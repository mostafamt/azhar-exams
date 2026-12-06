import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LOAD_ERROR_MESSAGE, LoadingState } from '@/components/empty-state';
import { CompareView } from '@/components/exam/compare-view';
import { PageList } from '@/components/exam/page-list';
import { RevealSheet } from '@/components/exam/reveal-sheet';
import { ViewerHeader } from '@/components/exam/viewer-header';
import { ViewerTabs, type ViewerTab } from '@/components/exam/viewer-tabs';
import { CheckIcon } from '@/components/icons';
import { PageViewerModal } from '@/components/page-viewer-modal';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import {
  type Exam,
  examTitle,
  hasAnswers,
  pagesLabel,
  type Subject,
  termLabel,
  useExam,
  useGrade,
  useSubject,
} from '@/data/content';
import { useAnswersRevealed } from '@/hooks/use-answers-revealed';
import { useLightStatusBar } from '@/hooks/use-light-status-bar';
import { toArabicDigits } from '@/utils/arabic';

type PageSet = 'exam' | 'answers';
type Tab = PageSet | 'compare';

/** Room under the last exam page for the «اعرض الإجابة» bar. */
const REVEAL_BAR_SPACE = 110;

/** «{subject} · {term}», or the exam's own name when it has one. */
function viewerTitle(subject: Subject, exam: Exam) {
  return `${subject.name} · ${exam.name?.trim() || termLabel(exam.term) || examTitle(exam)}`;
}

/**
 * Exam viewer (8c · Exam + answer sheet viewer, docs/exam-answers-plan.md): the exam pages and,
 * when the exam has them, the answer sheet in a second tab and both split in «مقارنة». Those stay locked until
 * the student confirms «هل انتهيت من الحل؟». `?view=answers` opens the answers (or that question).
 */
export default function ExamScreen() {
  const { gradeId, sectionId, subjectId, examId, view } = useLocalSearchParams<{
    gradeId: string;
    sectionId: string;
    subjectId: string;
    examId: string;
    view?: string;
  }>();
  const grade = useGrade(gradeId);
  const subject = useSubject(gradeId, sectionId, subjectId);
  const exam = useExam(gradeId, sectionId, subjectId, examId);
  const [tab, setTab] = useState<Tab>('exam');
  // Mounted on first visit, then kept so its panes keep their scroll.
  const [compareMounted, setCompareMounted] = useState(false);
  const [openPage, setOpenPage] = useState<{ set: PageSet; index: number } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const answers = useAnswersRevealed(`${gradeId}/${sectionId}/${subjectId}/${examId}`);
  const [viewHandled, setViewHandled] = useState(view !== 'answers');
  const insets = useSafeAreaInsets();
  useLightStatusBar();

  // `?view=answers`: once the exam and the saved reveal are loaded, open the answers or ask first.
  if (!viewHandled && exam.data && !answers.loading) {
    setViewHandled(true);
    if (hasAnswers(exam.data)) {
      if (answers.revealed) setTab('answers');
      else setSheetOpen(true);
    }
  }

  if (subject.loading || exam.loading) {
    return (
      <View style={styles.screen}>
        <ViewerHeader title="" />
        <LoadingState tone="dark" />
      </View>
    );
  }
  if (subject.error || exam.error || !subject.data || !exam.data) {
    const missing = !subject.error && !exam.error;
    return (
      <View style={styles.screen}>
        <ViewerHeader title={missing ? 'غير موجود' : ''} />
        <EmptyState message={missing ? 'هذا النموذج غير موجود.' : LOAD_ERROR_MESSAGE} tone="dark" />
      </View>
    );
  }

  const examPages = exam.data.images ?? [];
  const answerPages = exam.data.answerImages ?? [];
  const showAnswers = hasAnswers(exam.data);
  // Answers can disappear while the screen is open (removed in the dashboard).
  const current = showAnswers && answers.revealed ? tab : 'exam';
  const subtitle = [grade.data?.name, exam.data.year && toArabicDigits(exam.data.year)]
    .filter(Boolean)
    .join(' · ');
  const viewerPages = openPage?.set === 'answers' ? answerPages : examPages;
  const tabs: ViewerTab<Tab>[] = [
    { id: 'exam', label: 'الامتحان' },
    { id: 'answers', label: 'الإجابة', locked: !answers.revealed },
    { id: 'compare', label: 'مقارنة', locked: !answers.revealed },
  ];

  const pickTab = (next: Tab) => {
    if (next !== 'exam' && !answers.revealed) return setSheetOpen(true);
    if (next === 'compare') setCompareMounted(true);
    setTab(next);
  };
  const showAnswerTab = () => pickTab('answers');
  const confirmReveal = () => {
    answers.reveal();
    setSheetOpen(false);
    setTab('answers');
  };

  return (
    <View style={styles.screen}>
      <ViewerHeader title={viewerTitle(subject.data, exam.data)} subtitle={subtitle}>
        {showAnswers && (
          <ViewerTabs
            tabs={tabs}
            selectedId={current}
            onPress={pickTab}
          />
        )}
      </ViewerHeader>

      <PageList
        pages={examPages}
        label="الامتحان"
        emptyMessage="لا توجد صفحات لهذا النموذج بعد."
        bottomInset={insets.bottom + (showAnswers ? REVEAL_BAR_SPACE : 24)}
        hidden={current !== 'exam'}
        onOpenPage={(index) => setOpenPage({ set: 'exam', index })}
      />
      {showAnswers && (
        <PageList
          pages={answerPages}
          label="نموذج الإجابة"
          emptyMessage="لا يوجد نموذج إجابة لهذا الامتحان بعد."
          header={<AnswersBanner pageCount={answerPages.length} />}
          bottomInset={insets.bottom + 24}
          hidden={current !== 'answers'}
          onOpenPage={(index) => setOpenPage({ set: 'answers', index })}
        />
      )}

      {showAnswers && compareMounted && (
        <CompareView
          examPages={examPages}
          answerPages={answerPages}
          hidden={current !== 'compare'}
          onOpenPage={(set, index) => setOpenPage({ set, index })}
        />
      )}

      {showAnswers && current === 'exam' && (
        <View style={[styles.revealBar, { paddingBottom: 16 + insets.bottom }]}>
          <Pressable
            onPress={showAnswerTab}
            accessibilityRole="button"
            style={({ pressed }) => [styles.revealButton, pressed && styles.pressed]}>
            <CheckIcon color={Brand.white} size={20} strokeWidth={2.5} />
            <Text style={styles.revealText}>انتهيت من الحل؟ اعرض الإجابة</Text>
          </Pressable>
        </View>
      )}

      <RevealSheet visible={sheetOpen} onReveal={confirmReveal} onClose={() => setSheetOpen(false)} />

      <PageViewerModal
        pages={viewerPages.map((page) => page.url)}
        pageIndex={openPage?.index ?? null}
        onChangePage={(index) => setOpenPage((open) => open && { ...open, index })}
        onClose={() => setOpenPage(null)}
      />
    </View>
  );
}

/** «نموذج الإجابة الرسمي · صفحتان» above the answer pages. */
function AnswersBanner({ pageCount }: { pageCount: number }) {
  return (
    <View style={styles.banner}>
      <CheckIcon color="#6EE7B7" size={16} strokeWidth={2.5} />
      <Text style={styles.bannerText}>نموذج الإجابة الرسمي · {pagesLabel(pageCount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#020617',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.35)',
    backgroundColor: 'rgba(16,185,129,0.12)',
  },
  revealBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 12,
    paddingHorizontal: 16,
    backgroundColor: Brand.background,
    borderTopWidth: 1,
    borderTopColor: Brand.surface,
  },
  revealButton: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Brand.primary,
  },
  revealText: {
    fontSize: 16,
    lineHeight: 26,
    fontFamily: Fonts.extraBold,
    color: Brand.white,
  },
  pressed: {
    opacity: 0.8,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    fontFamily: Fonts.bold,
    color: '#6EE7B7',
  },
});
