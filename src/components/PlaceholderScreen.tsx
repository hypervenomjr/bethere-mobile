import React from 'react';
import { Screen } from './ui/Screen';
import { AppText } from './ui/Text';
import { useTokens } from '@/theme/ThemeProvider';

export interface PlaceholderScreenProps {
  title: string;
  subtitle?: string;
}

/**
 * PlaceholderScreen — a titled <Screen> used by every not-yet-built route.
 * <PlaceholderScreen title="Discover" subtitle="(attendee)/index" />
 * Screen-builders: replace the route file's contents, keep the route's
 * file path/name unchanged so navigation continues to work.
 */
export function PlaceholderScreen({ title, subtitle }: PlaceholderScreenProps) {
  const { space } = useTokens();
  return (
    <Screen>
      <AppText variant="display" tone="ink">
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="label" tone="muted" mono style={{ marginTop: space.xs }}>
          {subtitle}
        </AppText>
      ) : null}
    </Screen>
  );
}
