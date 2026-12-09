import { Pressable, View } from 'react-native';
import type { Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';

const options: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'am', label: 'አማርኛ' },
];

export function LocaleSwitch({
  locale,
  onChange,
}: {
  locale: Locale;
  onChange: (locale: Locale) => void;
}) {
  const { color } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xxs }}>
      {options.map(option => {
        const selected = option.value === locale;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => ({
              minHeight: 48,
              justifyContent: 'center',
              paddingHorizontal: space.xs,
              borderBottomWidth: selected ? 1 : 0,
              borderBottomColor: color.brand,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <AppText
              locale={option.value === 'am' ? 'am' : locale}
              size={14}
              weight={selected ? 'medium' : 'regular'}
              tone={selected ? 'primary' : 'tertiary'}
              latinOnly={option.value === 'en'}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
