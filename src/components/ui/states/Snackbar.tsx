import React, { useEffect } from 'react';
import { View, Pressable } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from '../Text';
import { Icon } from '../Icon';
import type { BannerTone } from './InlineError';

export interface SnackbarProps {
  tone?: BannerTone;
  message: string;
  onClose: () => void;
  /** Auto-dismiss delay in ms. Default 5000. */
  duration?: number;
}

/**
 * Snackbar — floating, self-dismissing error/status toast with a close
 * button. Renders as position:absolute so it overlays scrollable content
 * instead of scrolling away with it. <Snackbar tone="crit" message={error}
 * onClose={() => setError(null)} />
 */
export function Snackbar({ tone = 'crit', message, onClose, duration = 5000 }: SnackbarProps) {
  const { skin, semantic, radii, space } = useTokens();

  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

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
    <View style={{ position: 'absolute', left: space.lg, right: space.lg, bottom: space.lg }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          backgroundColor: bg,
          borderRadius: radii.md,
          paddingHorizontal: space.md,
          paddingVertical: space.sm,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 12,
          elevation: 6,
        }}
      >
        <Icon name={icon} color={fg} size={16} />
        <AppText variant="body" weight="sb" style={{ color: fg, flex: 1 }}>
          {message}
        </AppText>
        <Pressable onPress={onClose} hitSlop={8}>
          <Icon name="close" color={fg} size={16} />
        </Pressable>
      </View>
    </View>
  );
}
