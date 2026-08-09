import React, { forwardRef, useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from './Text';
import { InlineError } from './states';

export interface FieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

/**
 * Field — labeled themed text input for forms.
 * <Field label="Email" value={...} onChangeText={...} error={errors.email?.message} />
 * Renders a `label`-variant caption, a surface-bg/line-border TextInput
 * (radius md, 44 min height, border flips to accent while focused), and an
 * optional `InlineError` row when `error` is set. Theme-aware — no
 * hardcoded hex. Forwards the ref to the underlying RN TextInput.
 */
export const Field = forwardRef<TextInput, FieldProps>(function Field(
  { label, error, onFocus, onBlur, ...rest },
  ref
) {
  const { skin, radii, space, fonts, semantic } = useTokens();
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ marginBottom: space.lg }}>
      <AppText variant="label" tone="muted" style={{ marginBottom: space.xs }}>
        {label}
      </AppText>
      <TextInput
        ref={ref}
        style={{
          minHeight: rest.multiline ? 112 : 44,
          borderRadius: radii.md,
          borderWidth: 1,
          borderColor: error ? semantic.crit : focused ? skin.accent : skin.line,
          backgroundColor: skin.surface,
          color: skin.ink,
          paddingHorizontal: space.md,
          paddingVertical: rest.multiline ? space.md : undefined,
          fontFamily: fonts.sans.m,
          fontSize: 13.5,
        }}
        placeholderTextColor={skin.muted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...rest}
      />
      {error ? <InlineError message={error} /> : null}
    </View>
  );
});
