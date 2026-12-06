import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Brand, Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

type Tone = 'light' | 'dark';

export function EmptyState({ message, tone = 'light' }: { message: string; tone?: Tone }) {
  const dark = tone === 'dark';
  return (
    <View style={[styles.container, dark && styles.containerDark]}>
      <Text style={[styles.message, dark && styles.messageDark]}>{message}</Text>
    </View>
  );
}

export function LoadingState({ tone = 'light' }: { tone?: Tone }) {
  const dark = tone === 'dark';
  return (
    <View style={[styles.container, dark && styles.containerDark]}>
      <ActivityIndicator size="large" color={dark ? Brand.primaryBright : Colors.primary} />
    </View>
  );
}

/** Shown when a Firestore read fails, usually because the device is offline. */
export const LOAD_ERROR_MESSAGE = 'تعذّر تحميل البيانات، تحقق من اتصالك بالإنترنت.';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  containerDark: {
    backgroundColor: 'transparent',
  },
  message: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  // Cairo has a separate family per weight, so fontWeight is reset.
  messageDark: {
    fontFamily: Fonts.semiBold,
    fontWeight: 'normal',
    color: Brand.textMuted,
  },
});
