import React from 'react';
import { View } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';

export type BarTone = 'bar' | 'accent' | 'good' | 'warn';

export interface BarProps {
  /** Fill ratio, clamped to [0, 1]. */
  ratio: number;
  tone?: BarTone;
  height?: number;
}

/**
 * Bar — a horizontal progress track. <Bar ratio={0.62} tone="good" />
 * Ghost track (skin.barGhost) + a colored fill sized by ratio (0..1).
 * tone: bar (skin.bar) | accent (skin.accent) | good | warn (semantic).
 */
export function Bar({ ratio, tone = 'bar', height = 8 }: BarProps) {
  const { skin, semantic } = useTokens();
  const clamped = Math.max(0, Math.min(1, ratio));

  const fillColor = (() => {
    switch (tone) {
      case 'accent':
        return skin.accent;
      case 'good':
        return semantic.good;
      case 'warn':
        return semantic.warn;
      case 'bar':
      default:
        return skin.bar;
    }
  })();

  return (
    <View
      style={{
        height,
        borderRadius: height / 2,
        backgroundColor: skin.barGhost,
        overflow: 'hidden',
        width: '100%',
      }}
    >
      <View
        style={{
          height: '100%',
          width: `${clamped * 100}%`,
          borderRadius: height / 2,
          backgroundColor: fillColor,
        }}
      />
    </View>
  );
}
