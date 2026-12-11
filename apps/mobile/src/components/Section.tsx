import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { AppText } from './AppText';

export function Section({
  locale,
  title,
  actionLabel,
  onAction,
  children,
  first = false,
}: {
  locale: Locale;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
  first?: boolean;
}) {
  const { color } = useTheme();
  return (
    <View style={{ marginTop: first ? space.sm : space.xl }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: space.sm,
          paddingBottom: space.xs,
          borderTopWidth: 1,
          borderTopColor: color.borderSubtle,
        }}
      >
        <AppText locale={locale} size={15} weight="semibold">
          {title}
        </AppText>
        {actionLabel && onAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            onPress={onAction}
            hitSlop={8}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <AppText locale={locale} size={13} weight="medium" tone="brand">
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function KeyValueRow({
  locale,
  label,
  value,
  latin = false,
  multiline = false,
}: {
  locale: Locale;
  label: string;
  value: string;
  latin?: boolean;
  multiline?: boolean;
}) {
  const { color } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: space.sm,
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
      }}
    >
      <View style={{ width: '40%', paddingRight: space.sm }}>
        <AppText locale={locale} size={13} tone="secondary">
          {label}
        </AppText>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText locale={locale} size={14} latinOnly={latin} numberOfLines={multiline ? undefined : 3}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

export function InsetNote({
  locale,
  title,
  body,
}: {
  locale: Locale;
  title?: string;
  body: string;
}) {
  const { color } = useTheme();
  return (
    <View
      style={{
        marginTop: space.md,
        paddingTop: space.sm,
        borderTopWidth: 1,
        borderTopColor: color.borderSubtle,
      }}
    >
      {title ? (
        <AppText locale={locale} size={13} weight="medium" style={{ marginBottom: 2 }}>
          {title}
        </AppText>
      ) : null}
      <AppText locale={locale} size={13} tone="secondary">
        {body}
      </AppText>
    </View>
  );
}
