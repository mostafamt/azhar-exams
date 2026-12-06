import { Modal, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DocumentCheckIcon } from '@/components/icons';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

// A modal is its own native window, so the root's RTL doesn't reach it (see _layout.tsx).
const rtl: ViewStyle = Platform.OS === 'web' ? {} : { direction: 'rtl' };

type Props = {
  visible: boolean;
  onReveal: () => void;
  /** Also the Android back button and a tap on the backdrop. */
  onClose: () => void;
};

/** «هل انتهيت من الحل؟»: asks the student to try the exam before showing the answers (8c). */
export function RevealSheet({ visible, onReveal, onClose }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent>
      <View style={[styles.overlay, rtl]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="إغلاق" />
        <Animated.View
          entering={SlideInDown.duration(220)}
          style={[styles.sheet, { paddingBottom: 28 + insets.bottom }]}
          accessibilityViewIsModal
          accessibilityLabel="عرض الإجابة">
          <View style={styles.handle} />
          <View style={styles.iconTile}>
            <DocumentCheckIcon color={Brand.accentBright} size={30} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            هل انتهيت من الحل؟
          </Text>
          <Text style={styles.body}>
            حاول حلّ الأسئلة بنفسك أولًا، ثم قارن إجاباتك بالنموذج — هكذا تتعلّم أكثر.
          </Text>

          <Pressable
            onPress={onReveal}
            accessibilityRole="button"
            style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
            <Text style={styles.primaryText}>نعم، اعرض الإجابة</Text>
          </Pressable>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.secondaryText}>ليس بعد، أكمل الحل</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(2,6,23,0.72)',
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 12,
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: '#111A2E',
    borderTopWidth: 1,
    borderColor: Brand.border,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: Brand.border,
  },
  iconTile: {
    width: 64,
    height: 64,
    marginTop: 6,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.accentSoft,
  },
  title: {
    fontSize: 20,
    lineHeight: 32,
    fontFamily: Fonts.extraBold,
    color: Brand.text,
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 25,
    fontFamily: Fonts.regular,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  primary: {
    alignSelf: 'stretch',
    height: 54,
    marginTop: 4,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Brand.primary,
  },
  primaryText: {
    fontSize: 16,
    lineHeight: 26,
    fontFamily: Fonts.extraBold,
    color: Brand.white,
  },
  secondary: {
    alignSelf: 'stretch',
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Brand.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Fonts.bold,
    color: Brand.text,
  },
  pressed: {
    opacity: 0.8,
  },
});
