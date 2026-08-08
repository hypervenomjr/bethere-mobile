import React from 'react';
import { View } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from '../Text';
import { Icon, type IconName } from '../Icon';
import { Button } from '../Button';

export interface EmptyViewProps {
  icon?: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * EmptyView — icon + title + message + optional action button.
 * <EmptyView icon="search" title="No events yet" message="Pull to refresh" />
 * Render when a query succeeds with zero items.
 */
export function EmptyView({ icon = 'search', title, message, actionLabel, onAction }: EmptyViewProps) {
  const { skin, space } = useTokens();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: skin.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: space.lg,
        }}
      >
        <Icon name={icon} color={skin.muted} size={26} />
      </View>
      <AppText variant="h2" tone="ink" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      {message ? (
        <AppText
          variant="body"
          tone="muted"
          style={{ textAlign: 'center', marginTop: space.xs, maxWidth: 260 }}
        >
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button variant="secondary" size="sm" onPress={onAction} style={{ marginTop: space.lg }}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}
