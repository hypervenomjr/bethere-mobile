import React from 'react';
import { Text, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';

export type TextVariant = 'display' | 'h1' | 'h2' | 'title' | 'body' | 'label' | 'micro';
export type TextTone = 'ink' | 'muted' | 'accent' | 'good' | 'warn' | 'crit' | 'inverse';
export type SansWeight = 'r' | 'm' | 'sb' | 'b' | 'xb';

interface VariantSpec {
  fontSize: number;
  lineHeight: number;
  weight: SansWeight;
  letterSpacing?: number;
  textTransform?: TextStyle['textTransform'];
}

const VARIANTS: Record<TextVariant, VariantSpec> = {
  display: { fontSize: 26, lineHeight: 32, weight: 'xb' },
  h1: { fontSize: 20, lineHeight: 26, weight: 'b' },
  h2: { fontSize: 17, lineHeight: 23, weight: 'b' },
  title: { fontSize: 15, lineHeight: 20, weight: 'sb' },
  body: { fontSize: 13.5, lineHeight: 19, weight: 'm' },
  label: { fontSize: 11, lineHeight: 15, weight: 'm' },
  micro: { fontSize: 9.5, lineHeight: 13, weight: 'b', letterSpacing: 0.6, textTransform: 'uppercase' },
};

// `micro` is mono by default per the brief ("micro(9.5 mono/b uppercase +ls)").
const MONO_DEFAULT_VARIANTS: TextVariant[] = ['micro'];

// react-native-svg/RN mono weights only ship r/m/b — map sb/xb down to the
// closest available mono weight.
const MONO_WEIGHT_FALLBACK: Record<SansWeight, 'r' | 'm' | 'b'> = {
  r: 'r',
  m: 'm',
  sb: 'b',
  b: 'b',
  xb: 'b',
};

export interface AppTextProps extends RNTextProps {
  variant?: TextVariant;
  weight?: SansWeight;
  tone?: TextTone;
  mono?: boolean;
  children?: React.ReactNode;
}

/**
 * AppText — the only text component screens should use.
 * <AppText variant="h1" tone="ink">Title</AppText>
 * variant sets size/weight/lineHeight; weight overrides the variant's
 * default weight; tone picks the color from the active skin/semantic
 * tokens; mono switches the family to JetBrains Mono with tabular figures
 * (numbers line up in a column — use for money/counters).
 */
export function AppText({
  variant = 'body',
  weight,
  tone = 'ink',
  mono,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { skin, fonts, semantic } = useTokens();
  const spec = VARIANTS[variant];
  const isMono = mono ?? MONO_DEFAULT_VARIANTS.includes(variant);
  const resolvedWeight = weight ?? spec.weight;

  const color: string = (() => {
    switch (tone) {
      case 'ink':
        return skin.ink;
      case 'muted':
        return skin.muted;
      case 'accent':
        return skin.accent;
      case 'good':
        return semantic.good;
      case 'warn':
        return semantic.warn;
      case 'crit':
        return semantic.crit;
      case 'inverse':
        return skin.accentInk;
      default:
        return skin.ink;
    }
  })();

  const fontFamily = isMono
    ? fonts.mono[MONO_WEIGHT_FALLBACK[resolvedWeight]]
    : fonts.sans[resolvedWeight];

  return (
    <Text
      style={[
        {
          fontFamily,
          fontSize: spec.fontSize,
          lineHeight: spec.lineHeight,
          letterSpacing: spec.letterSpacing,
          textTransform: spec.textTransform,
          color,
        },
        isMono && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
