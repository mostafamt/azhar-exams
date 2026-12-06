import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ForwardIcon } from '@/components/icons';
import { Brand } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

type Props = {
  title: string;
  subtitle?: string;
  /** Image URL. */
  thumbnail?: string;
  onPress: () => void;
};

/** Tappable row used for grades, subjects and exams, in the dark design. */
export function ListCard({ title, subtitle, thumbnail, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {thumbnail !== undefined && (
        <Image source={thumbnail} style={styles.thumbnail} contentFit="cover" contentPosition="top" />
      )}
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <ForwardIcon color={Brand.textMuted} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: Brand.border,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pressed: {
    opacity: 0.8,
  },
  thumbnail: {
    width: 48,
    height: 64,
    borderRadius: 6,
    backgroundColor: Brand.white,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    lineHeight: 26,
    fontFamily: Fonts.bold,
    color: Brand.text,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 21,
    fontFamily: Fonts.regular,
    color: Brand.textMuted,
  },
});
