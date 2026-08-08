import React from 'react';
import { Pressable, View } from 'react-native';
import { useMode } from '@/store/mode';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText } from './ui/Text';

/**
 * ModeToggle — always-reachable pill that flips useMode() between
 * 'attendee' and 'host', re-theming the whole app instantly. Drop it in a
 * screen header, e.g. <Stack.Screen options={{ headerRight: () => <ModeToggle /> }} />.
 */
export function ModeToggle() {
  const { mode, toggle } = useMode();
  const { skin, radii, space } = useTokens();

  return (
    <Pressable
      onPress={toggle}
      hitSlop={8}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: skin.chip,
        borderRadius: radii.pill,
        paddingHorizontal: space.md,
        paddingVertical: space.xs,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: skin.accent,
          marginRight: space.xs,
        }}
      />
      <AppText variant="label" weight="sb" tone="accent">
        {mode === 'attendee' ? 'Attendee' : 'Host'}
      </AppText>
    </Pressable>
  );
}
