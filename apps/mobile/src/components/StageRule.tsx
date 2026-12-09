import { View } from 'react-native';
import { useTheme, space } from '../theme';

export interface StageRuleProps {
  currentIndex: number;
  total?: number;
  accessibilityLabel: string;
}

/**
 * A quiet stage rule: one 2px segment per stage. Completed stages sit in
 * border-strong, the current stage in brand, locked stages in border-subtle.
 * Text carries the stage name; the rule never carries a label.
 */
export function StageRule({ currentIndex, total = 8, accessibilityLabel }: StageRuleProps) {
  const { color } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 1, max: total, now: currentIndex + 1 }}
      style={{ flexDirection: 'row', gap: space.xxs }}
    >
      {Array.from({ length: total }, (_, index) => {
        const backgroundColor =
          index === currentIndex
            ? color.brand
            : index < currentIndex
              ? color.borderStrong
              : color.borderSubtle;
        return <View key={index} style={{ flex: 1, height: 2, backgroundColor }} />;
      })}
    </View>
  );
}
