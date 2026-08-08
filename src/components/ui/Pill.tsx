import React from 'react';
import { View } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from './Text';

export type PillTone = 'neutral' | 'accent' | 'good' | 'warn' | 'crit';

export interface PillProps {
  tone?: PillTone;
  children: React.ReactNode;
}

/**
 * Pill — small chip badge. <Pill tone="good">COVERED</Pill>
 * Renders a tone-colored chip background with mono micro-variant text in
 * the matching foreground color. tone: neutral|accent|good|warn|crit.
 */
export function Pill({ tone = 'neutral', children }: PillProps) {
  const { skin, semantic, radii, space } = useTokens();

  // No dedicated "good" chip token exists (brief only defines critChip/
  // warnChip); the skin's own `chip` reads as a green tint in host mode
  // (#EAF6F0, matching the design) and doubles as the accent chip in
  // attendee mode. See FOUNDATION.md for this note.
  const { bg, fg } = (() => {
    switch (tone) {
      case 'accent':
        return { bg: skin.chip, fg: skin.accent };
      case 'good':
        return { bg: skin.chip, fg: semantic.good };
      case 'warn':
        return { bg: semantic.warnChip, fg: semantic.warn };
      case 'crit':
        return { bg: semantic.critChip, fg: semantic.crit };
      case 'neutral':
      default:
        return { bg: skin.surfaceAlt, fg: skin.muted };
    }
  })();

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: bg,
        borderRadius: radii.pill,
        paddingHorizontal: space.sm,
        paddingVertical: 4,
      }}
    >
      <AppText variant="micro" mono style={{ color: fg }}>
        {children}
      </AppText>
    </View>
  );
}
