import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, View, Animated, Easing } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from '../Text';

export interface LoadingViewProps {
  /** Optional caption under the spinner, e.g. "Loading events…". */
  label?: string;
}

/**
 * LoadingView — centered spinner + optional label. Render while a query is
 * pending: `if (isPending) return <LoadingView label="Loading events…" />`.
 */
export function LoadingView({ label }: LoadingViewProps) {
  const { skin, space } = useTokens();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl }}>
      <ActivityIndicator size="large" color={skin.accent} />
      {label ? (
        <AppText variant="body" tone="muted" style={{ marginTop: space.md, textAlign: 'center' }}>
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

export interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: React.ComponentProps<typeof Animated.View>['style'];
}

/**
 * Skeleton — animated pulse block for card placeholders while loading.
 * <Skeleton width="100%" height={80} />
 */
export function Skeleton({ width = '100%', height = 16, borderRadius, style }: SkeletonProps) {
  const { skin, radii } = useTokens();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, easing: Easing.ease, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 650, easing: Easing.ease, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: borderRadius ?? radii.sm,
          backgroundColor: skin.surfaceAlt,
          opacity,
        },
        style,
      ]}
    />
  );
}
