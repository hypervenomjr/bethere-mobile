import React from 'react';
import { View } from 'react-native';
import { useGlobalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { AppText, Card, ErrorView, LoadingView, Pill, Screen } from '@/components/ui';
import { useTokens } from '@/theme/ThemeProvider';

export default function Guests() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { space } = useTokens();
  const guests = useQuery({ queryKey: ['guests', id], queryFn: () => api.getGuests(id), enabled: !!id });
  if (guests.isPending) return <Screen><LoadingView label="Loading guests..." /></Screen>;
  if (guests.isError) return <Screen><ErrorView onRetry={guests.refetch} /></Screen>;
  return <Screen scroll contentContainerStyle={{ gap: space.md }}>
    <View><AppText variant="micro" tone="accent">EVENT GUESTS</AppText><AppText variant="display">Who is coming</AppText></View>
    {guests.data.map((guest) => <Card key={guest.attendanceId} style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}><View style={{ flex: 1 }}><AppText variant="title" weight="sb">{guest.name}</AppText><AppText variant="label" tone="muted">{guest.selectionLabel}</AppText></View><Pill tone={guest.checkedInAt ? 'good' : 'neutral'}>{guest.checkedInAt ? 'INSIDE' : 'COMING'}</Pill></View>
      <AppText variant="body">{guest.email}</AppText><AppText variant="body">{guest.phone || 'Phone not added'}</AppText>
    </Card>)}
  </Screen>;
}
