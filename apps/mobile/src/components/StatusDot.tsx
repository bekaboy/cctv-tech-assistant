import { View } from 'react-native';
import { useTheme } from '../theme';

export type StatusTone = 'neutral' | 'pending' | 'brand' | 'danger';

/** A 6px solid dot. Status is text plus dot only — no badge, chip, or box. */
export function StatusDot({ tone }: { tone: StatusTone }) {
  const { color } = useTheme();
  const backgroundColor = {
    neutral: color.text3,
    pending: color.warning,
    brand: color.brand,
    danger: color.danger,
  }[tone];

  return (
    <View accessible={false} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor }} />
  );
}
