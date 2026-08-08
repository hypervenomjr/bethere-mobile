import React from 'react';
import { View } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from '../Text';
import { Icon } from '../Icon';

export interface InlineErrorProps {
  message: string;
}

/**
 * InlineError — small crit-toned text row for a form/field error.
 * <InlineError message="Enter a valid email" />
 */
export function InlineError({ message }: InlineErrorProps) {
  const { semantic, space } = useTokens();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: space.xs, gap: space.xs }}>
      <Icon name="bang" color={semantic.crit} size={14} />
      <AppText variant="label" tone="crit">
        {message}
      </AppText>
    </View>
  );
}

export type BannerTone = 'good' | 'warn' | 'crit' | 'accent';

export interface BannerProps {
  tone?: BannerTone;
  message: string;
}

/**
 * Banner — toast-style full-width banner row. <Banner tone="crit" message="Payment failed" />
 * Meant to sit at the top of a screen (e.g. rendered by a screen-level
 * toast/snackbar host) — this component itself is just the visual row.
 */
export function Banner({ tone = 'accent', message }: BannerProps) {
  const { skin, semantic, radii, space } = useTokens();

  const { bg, fg, icon } = (() => {
    switch (tone) {
      case 'good':
        return { bg: skin.chip, fg: semantic.good, icon: 'check' as const };
      case 'warn':
        return { bg: semantic.warnChip, fg: semantic.warn, icon: 'bang' as const };
      case 'crit':
        return { bg: semantic.critChip, fg: semantic.crit, icon: 'bang' as const };
      case 'accent':
      default:
        return { bg: skin.chip, fg: skin.accent, icon: 'check' as const };
    }
  })();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.sm,
        backgroundColor: bg,
        borderRadius: radii.md,
        paddingHorizontal: space.md,
        paddingVertical: space.sm,
      }}
    >
      <Icon name={icon} color={fg} size={16} />
      <AppText variant="body" weight="sb" style={{ color: fg, flex: 1 }}>
        {message}
      </AppText>
    </View>
  );
}
