import React from 'react';
import { View, type ViewProps } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';

export interface CardProps extends ViewProps {
  /** Lay children out horizontally instead of the default vertical stack. */
  row?: boolean;
  children?: React.ReactNode;
}

/**
 * Card — surface container. <Card>...</Card> or <Card row>...</Card>
 * surface bg, radii.xl corners, 1px line border, space.lg padding.
 */
export function Card({ row = false, style, children, ...rest }: CardProps) {
  const { skin, radii, space } = useTokens();
  return (
    <View
      style={[
        {
          backgroundColor: skin.surface,
          borderRadius: radii.xl,
          borderWidth: 1,
          borderColor: skin.line,
          padding: space.lg,
          flexDirection: row ? 'row' : 'column',
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
