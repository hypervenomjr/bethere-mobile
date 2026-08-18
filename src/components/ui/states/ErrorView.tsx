import React from 'react';
import { View } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from '../Text';
import { Icon } from '../Icon';
import { Button } from '../Button';

export interface ErrorViewProps {
  title?: string;
  /** Human-readable message, e.g. "Couldn't load events. Check your connection." */
  message?: string;
  onRetry?: () => void;
}

/**
 * ErrorView — crit-toned icon + title + message + Retry button.
 * `if (isError) return <ErrorView onRetry={refetch} />`
 * Default copy is generic; pass `message` with a screen-specific, human
 * sentence whenever you know what failed.
 */
export function ErrorView({
  title = "We're not able to service your request right now",
  message = 'Please be patient and try again later.',
  onRetry,
}: ErrorViewProps) {
  const { semantic, space } = useTokens();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: semantic.critChip,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: space.lg,
        }}
      >
        <Icon name="bang" color={semantic.crit} size={26} />
      </View>
      <AppText variant="h2" tone="ink" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      <AppText variant="body" tone="muted" style={{ textAlign: 'center', marginTop: space.xs, maxWidth: 260 }}>
        {message}
      </AppText>
      {onRetry ? (
        <Button variant="primary" size="sm" onPress={onRetry} style={{ alignSelf: 'center', marginTop: space.lg }}>
          Retry
        </Button>
      ) : null}
    </View>
  );
}
