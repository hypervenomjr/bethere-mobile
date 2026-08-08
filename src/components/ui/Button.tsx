import React from 'react';
import { ActivityIndicator, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  iconRight?: React.ReactNode;
  /** Stretch to fill the parent's width. Default false. */
  fullWidth?: boolean;
  /** Outer layout style (e.g. marginTop) — merged after the button's own styling. */
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

const HEIGHTS: Record<ButtonSize, number> = { sm: 40, md: 48 }; // md keeps the 44pt min tap target

/**
 * Button — <Button variant="primary" onPress={...}>Continue</Button>
 * variants: primary (accent bg / accentInk text), secondary (surface bg,
 * ink text, line border), ghost (transparent, accent text). sizes: sm|md.
 * loading replaces the label with a spinner; iconRight renders after the
 * label; fullWidth stretches to the parent.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  iconRight,
  fullWidth = false,
  disabled,
  style,
  children,
  ...rest
}: ButtonProps) {
  const { skin, radii, space } = useTokens();
  const isDisabled = disabled || loading;

  const bg = variant === 'primary' ? skin.accent : variant === 'secondary' ? skin.surface : 'transparent';
  const textColor = variant === 'primary' ? skin.accentInk : variant === 'secondary' ? skin.ink : skin.accent;
  const borderColor = variant === 'secondary' ? skin.line : 'transparent';

  return (
    <Pressable
      disabled={isDisabled}
      style={({ pressed }) => [
        {
          height: HEIGHTS[size],
          minHeight: 44,
          borderRadius: radii.pill,
          backgroundColor: bg,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          paddingHorizontal: space.xl,
          opacity: pressed ? 0.7 : isDisabled ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          <AppText variant="title" weight="sb" style={{ color: textColor }}>
            {children}
          </AppText>
          {iconRight ? <View style={{ marginLeft: space.sm }}>{iconRight}</View> : null}
        </>
      )}
    </Pressable>
  );
}
