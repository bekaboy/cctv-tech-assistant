import { View } from 'react-native';
import type { Locale } from '../i18n';
import { space, useTheme } from '../theme';
import { ActionButton } from './ActionButton';
import { AppText } from './AppText';

export function EmptyState({
  locale,
  title,
  body,
  actionLabel,
  onAction,
}: {
  locale: Locale;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { color } = useTheme();
  return (
    <View
      style={{
        paddingTop: space.xl,
        paddingBottom: space.md,
        borderBottomWidth: 1,
        borderBottomColor: color.borderSubtle,
      }}
    >
      <AppText locale={locale} size={18} weight="medium">
        {title}
      </AppText>
      <AppText
        locale={locale}
        size={14}
        tone="secondary"
        style={{ marginTop: space.xs, maxWidth: 560 }}
      >
        {body}
      </AppText>
      {actionLabel && onAction ? (
        <View style={{ marginTop: space.md, alignSelf: 'flex-start' }}>
          <ActionButton locale={locale} label={actionLabel} onPress={onAction} variant="secondary" />
        </View>
      ) : null}
    </View>
  );
}
