import { Image } from 'expo-image';
import { type ReactElement, useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewToken,
} from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { type ExamImage, imageAspectRatio } from '@/data/content';
import { toArabicDigits } from '@/utils/arabic';

const PADDING = 14;
const MAX_PAGE_WIDTH = 900;
// Pages are often taller than the list (the compare panes), so "visible" means covering half of
// the list, not showing a share of the page.
const VIEWABILITY = { viewAreaCoveragePercentThreshold: 50 };

type Props = {
  pages: ExamImage[];
  /** Names the page set for screen readers, e.g. «الامتحان» or «نموذج الإجابة». */
  label: string;
  onOpenPage: (index: number) => void;
  emptyMessage: string;
  /** Shown above the first page, e.g. the answer sheet banner. */
  header?: ReactElement;
  /** Space under the last page, e.g. to clear a bottom bar. */
  bottomInset?: number;
  /** Hidden lists stay mounted, so switching back keeps their scroll position. */
  hidden?: boolean;
  /** No captions and no top padding, for the compare panes. */
  compact?: boolean;
  /** Index of the first page on screen. Must be stable (e.g. a state setter). */
  onVisiblePageChange?: (index: number) => void;
};

/** Scanned pages (8c · Exam + answer sheet viewer): white pages on a dark canvas, each with «صفحة N من M». Tap opens a page. */
export function PageList({
  pages,
  label,
  onOpenPage,
  emptyMessage,
  header,
  bottomInset = 24,
  hidden,
  compact,
  onVisiblePageChange,
}: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const pageWidth = Math.min(windowWidth - PADDING * 2, MAX_PAGE_WIDTH);
  const pageCount = toArabicDigits(pages.length);

  // FlatList doesn't allow this callback to change after the first render.
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken<ExamImage>[] }) => {
      const indexes = viewableItems.flatMap((item) => (item.index === null ? [] : [item.index]));
      if (indexes.length > 0) onVisiblePageChange?.(Math.min(...indexes));
    },
    [onVisiblePageChange]
  );

  return (
    <FlatList
      style={[styles.list, hidden && styles.hidden]}
      contentContainerStyle={[styles.content, compact && styles.contentCompact, { paddingBottom: bottomInset }]}
      data={pages}
      keyExtractor={(page) => page.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState message={emptyMessage} tone="dark" />}
      initialNumToRender={2}
      windowSize={3}
      removeClippedSubviews
      onViewableItemsChanged={onVisiblePageChange ? onViewableItemsChanged : undefined}
      viewabilityConfig={VIEWABILITY}
      renderItem={({ item, index }) => {
        const caption = `صفحة ${toArabicDigits(index + 1)} من ${pageCount}`;
        return (
          <View style={[styles.page, { width: pageWidth }]}>
            <Pressable
              onPress={() => onOpenPage(index)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`${label}، ${caption}`}
              style={({ pressed }) => pressed && styles.pressed}>
              <Image
                source={item.url}
                style={[styles.image, { aspectRatio: imageAspectRatio(item) }]}
                contentFit="contain"
                cachePolicy="memory-disk"
                recyclingKey={item.id}
                transition={150}
              />
            </Pressable>
            {!compact && (
              <Text style={styles.caption} importantForAccessibility="no">
                {caption}
              </Text>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: '#020617',
  },
  hidden: {
    display: 'none',
  },
  content: {
    padding: PADDING,
    gap: 10,
  },
  contentCompact: {
    paddingTop: 0,
  },
  page: {
    alignSelf: 'center',
    gap: 10,
  },
  image: {
    width: '100%',
    borderRadius: 6,
    backgroundColor: Brand.white,
  },
  caption: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: Fonts.regular,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
