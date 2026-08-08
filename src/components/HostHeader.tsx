import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Icon } from '@/components/ui';
import { ModeToggle } from '@/components/ModeToggle';

export interface HostHeaderProps {
  title: string;
  subtitle?: string;
  back?: boolean;
}

/** In-screen header for host management screens: back + title + subtitle + ModeToggle. */
export function HostHeader({ title, subtitle, back = true }: HostHeaderProps) {
  const { space } = useTokens();
  const router = useRouter();
  return (
    <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.md, gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flex: 1 }}>
          {back && (
            <Pressable onPress={() => router.back()} hitSlop={10}>
              <Icon name="chevronLeft" size={20} />
            </Pressable>
          )}
          <AppText variant="h1" numberOfLines={1}>{title}</AppText>
        </View>
        <ModeToggle />
      </View>
      {subtitle && <AppText variant="label" tone="muted">{subtitle}</AppText>}
    </View>
  );
}
