import { Feather } from '@expo/vector-icons';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { BorderRadius, Colors, FontFamily, FontSize, LetterSpacing, Spacing } from '../constants/tokens';

type Variant = 'correct' | 'wrong';

interface SwipeHintProps {
  variant: Variant;
  style?: StyleProp<ViewStyle>;
}

const config = {
  correct: {
    title: 'Swipe RIGHT · Matches',
    description: 'The definition fits the word',
    direction: 'RIGHT →',
    icon: 'check' as const,
    color: Colors.primaryLight,
    background: Colors.primaryDim,
    border: 'transparent',
    iconBorder: 'transparent',
  },
  wrong: {
    title: "Swipe LEFT · Doesn't match",
    description: "The definition doesn't fit the word",
    direction: '← LEFT',
    icon: 'x' as const,
    color: Colors.primaryLight,
    background: Colors.primaryDim,
    border: 'transparent',
    iconBorder: 'transparent',
  },
} as const;

export default function SwipeHint({ variant, style }: SwipeHintProps) {
  const { title, description, direction, icon, color, background, border, iconBorder } = config[variant];

  return (
    <View style={[styles.container, { backgroundColor: background, borderColor: border }, style]}>
      <View style={[styles.iconWrapper, { borderColor: iconBorder }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: Colors.textPrimary }]}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Text style={[styles.direction, { color }]}>{direction}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.xl,
    borderWidth: 0,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[4],
    gap: Spacing[3],
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: Spacing[1],
  },
  title: {
    fontFamily: FontFamily.displaySemibold,
    fontSize: FontSize.base,
  },
  description: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  direction: {
    fontFamily: FontFamily.displaySemibold,
    fontSize: FontSize.sm,
    letterSpacing: LetterSpacing.wide,
  },
});
