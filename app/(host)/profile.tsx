import React from 'react';
import { View } from 'react-native';
import { Screen, AppText } from '@/components/ui';
import { AccountForm } from '@/components/AccountForm';
import { useTokens } from '@/theme/ThemeProvider';

export default function HostProfile() {
  const { space } = useTokens();
  return (
    <Screen scroll contentContainerStyle={{ gap: space.md, paddingBottom: space.xxl }}>
      <View style={{ gap: space.xs }}>
        <AppText variant="micro" tone="accent">HOST SPACE</AppText>
        <AppText variant="display">Profile</AppText>
        <AppText variant="body" tone="muted">Your account, preferences, and sign-in details.</AppText>
      </View>
      <AccountForm />
    </Screen>
  );
}
