import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import type { Locale } from '../i18n';
import { radii, space, useTheme, useType } from '../theme';
import { Icon } from './Icon';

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
        ]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={6}
          onPress={() => onChangeText('')}
          style={({ pressed }) => ({
            width: 44,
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
