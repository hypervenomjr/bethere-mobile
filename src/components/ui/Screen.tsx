import React from 'react';
import { ScrollView, View, type ViewProps, type ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSkin, useTokens } from '@/theme/ThemeProvider';

export interface ScreenProps extends ViewProps {
  /** Wrap content in a ScrollView. Default false. */
  scroll?: boolean;
  /** Apply the standard screen padding (space.lg). Default true. */
  pad?: boolean;
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
  children?: React.ReactNode;
}

/**
 * Screen — top-level container for every route. SafeAreaView with the
 * active skin's canvas background. <Screen scroll pad> ... </Screen>
 */
export function Screen({ scroll = false, pad = true, style, contentContainerStyle, children, ...rest }: ScreenProps) {
  const skin = useSkin();
  const { space } = useTokens();

  const padding = pad ? space.lg : 0;

  if (scroll) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top', 'left', 'right']}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[{ padding }, contentContainerStyle]}
          {...rest}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top', 'left', 'right']}>
      <View style={[{ flex: 1, padding }, style]} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}
