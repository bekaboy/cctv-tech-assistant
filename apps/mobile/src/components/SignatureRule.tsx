import { View } from 'react-native';
import { useTheme } from '../theme';

export interface SignatureRuleProps {
  /** Optional extra vertical space above the mark. */
  offset?: number;
}

/**
 * Hairline survey tick rule — the product signature.
 * A 1px neutral rule with a 6px brand tick at the start. Never a side stripe
 * and never wrapped around a card.
 */
export function SignatureRule({ offset = 0 }: SignatureRuleProps) {
  const { color } = useTheme();
  return (
    <View
      accessible={false}
      style={{
        marginTop: offset,
        flexDirection: 'row',
        alignItems: 'flex-end',
      }}
    >
      <View style={{ width: 1, height: 6, backgroundColor: color.brand }} />
      <View style={{ flex: 1, height: 1, backgroundColor: color.borderSubtle }} />
    </View>
  );
}
