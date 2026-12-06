import { Pressable, StyleSheet, Text, View } from 'react-native';

import { LockIcon } from '@/components/icons';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

export type ViewerTab<Id extends string> = { id: Id; label: string; locked?: boolean };

type Props<Id extends string> = {
  tabs: ViewerTab<Id>[];
  selectedId: Id;
  /** Also called for locked tabs; the screen decides what a locked tab does. */
  onPress: (id: Id) => void;
};

/** «طريقة العرض» tabs of the exam viewer (8c): equal columns, the selected one filled indigo. */
export function ViewerTabs<Id extends string>({ tabs, selectedId, onPress }: Props<Id>) {
  return (
    <View style={styles.container} accessibilityRole="tablist" accessibilityLabel="طريقة العرض">
      {tabs.map((tab) => {
        const selected = tab.id === selectedId;
        const color = selected ? Brand.white : Brand.textMuted;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onPress(tab.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityHint={tab.locked ? 'مقفل حتى تعرض الإجابة' : undefined}
            style={({ pressed }) => [styles.tab, selected && styles.selected, pressed && !selected && styles.pressed]}>
            {tab.locked && <LockIcon color={color} size={14} strokeWidth={2.5} />}
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 14,
    backgroundColor: Brand.surface,
  },
  tab: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  selected: {
    backgroundColor: Brand.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: Fonts.bold,
  },
});
