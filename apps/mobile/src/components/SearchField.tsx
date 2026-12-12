import { useState } from 'react';
import { Platform, Pressable, TextInput, View, type TextStyle } from 'react-native';
import { t, type Locale } from '../i18n';
import { radii, space, useTheme, useType } from '../theme';
import { Icon } from './Icon';

const webInputReset = Platform.OS === 'web'
  ? ({ outlineStyle: 'none' } as unknown as TextStyle)
  : null;

export function SearchField({
  locale,
  value,
  onChangeText,
  placeholder,
  label,
  onSubmit,
  autoFocus = false,
}: {
  locale: Locale;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  label: string;
  onSubmit?: () => void;
  autoFocus?: boolean;
}) {
  const { color } = useTheme();
  const type = useType(locale);
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={{
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: focused ? color.brand : color.borderControl,
        borderRadius: radii.sm,
        backgroundColor: color.bg,
        paddingLeft: space.sm,
      }}
    >
      <Icon name="search" size={20} color={focused ? color.brand : color.text3} />
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={color.text3}
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus={autoFocus}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selectionColor={color.brand}
        style={[
          type(16),
          {
            flex: 1,
            minWidth: 0,
            color: color.text1,
            paddingHorizontal: space.xs,
            paddingVertical: space.sm,
          },
          webInputReset,
        ]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(locale, 'clear')}
          hitSlop={6}
          onPress={() => onChangeText('')}
          style={({ pressed }) => ({
            width: 48,
            height: 48,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <Icon name="close" size={18} color={color.text3} />
        </Pressable>
      ) : null}
    </View>
  );
}
