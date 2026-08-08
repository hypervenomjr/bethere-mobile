import React from 'react';
import { View, type ViewProps } from 'react-native';
import { useSkin } from '@/theme/ThemeProvider';

/**
 * Divider — a 1px horizontal rule in the skin's line color. <Divider />
 */
export function Divider({ style, ...rest }: ViewProps) {
  const skin = useSkin();
  return <View style={[{ height: 1, backgroundColor: skin.line }, style]} {...rest} />;
}
