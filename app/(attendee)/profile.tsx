import React from 'react';
import { Screen, AppText } from '@/components/ui';
import { AccountForm } from '@/components/AccountForm';
import { useTokens } from '@/theme/ThemeProvider';

export default function AttendeeProfile() {
  const { space } = useTokens();
  return (
    <Screen scroll>
      <AppText variant="display" style={{ marginBottom: space.lg }}>Profile</AppText>
      <AccountForm />
    </Screen>
  );
}
