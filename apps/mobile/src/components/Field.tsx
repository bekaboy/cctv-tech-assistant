import { TextInput, View, type KeyboardTypeOptions } from 'react-native';
import type { Locale } from '../i18n';
import { radii, space, useTheme, useType } from '../theme';
import { AppText } from './AppText';

export function FieldLabel({ locale, label }: { locale: Locale; label: string }) {
  return (
    <AppText locale={locale} size={13} weight="medium" tone="secondary">
      {label}
    </AppText>
  );
}

export function TextField({
  locale,
  label,
  value,
  onChangeText,
  placeholder,
  error,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
}: {
  locale: Locale;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}) {
  const { color } = useTheme();
  const type = useType(locale);

  return (
    <View>
      <FieldLabel locale={locale} label={label} />
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={color.text3}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        selectionColor={color.brand}
        style={[
          type(16),
          {
            minHeight: 48,
            marginTop: space.xxs,
            paddingHorizontal: space.sm,
            paddingVertical: space.xs,
            color: color.text1,
            backgroundColor: color.surface1,
            borderWidth: 1,
            borderColor: error ? color.danger : color.borderControl,
            borderRadius: radii.sm,
            textAlignVertical: multiline ? 'top' : 'center',
            ...(multiline ? { minHeight: 96 } : null),
          },
        ]}
      />
      {error ? (
        <AppText
          accessibilityLiveRegion="polite"
          locale={locale}
          size={13}
          tone="danger"
          style={{ marginTop: space.xxs }}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
