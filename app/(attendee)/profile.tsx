import React from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { Attendance, EventDetail } from '@/lib/api/types';
import { Screen, AppText, Card, Pill, type PillTone, Divider, LoadingView, ErrorView, EmptyView } from '@/components/ui';
import { AccountForm } from '@/components/AccountForm';
import { useTokens } from '@/theme/ThemeProvider';
import { selectionLabel } from './tickets/index';

export default function AttendeeProfile() {
  const { space } = useTokens();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['bookingHistory'],
    queryFn: () => api.getBookingHistory(),
  });

  return (
    <Screen scroll>
      <AppText variant="display" style={{ marginBottom: space.lg }}>Profile</AppText>
      <AccountForm />
      <Divider />
      <AppText variant="title" weight="sb" style={{ marginVertical: space.md }}>Booking history</AppText>
      {isPending ? (
        <LoadingView label="Loading history…" />
      ) : isError ? (
        <ErrorView onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyView icon="ticket" title="No bookings yet" message="Your past and cancelled bookings will show up here." />
      ) : (
        <View style={{ gap: space.md }}>
          {data.map((entry) => (
            <HistoryRow key={entry.id} entry={entry} />
          ))}
        </View>
      )}
    </Screen>
  );
}

function HistoryRow({ entry }: { entry: Attendance }) {
  const { space } = useTokens();
  const { data: event } = useQuery({
    queryKey: ['event', entry.eventId],
    queryFn: () => api.getEvent(entry.eventId),
  });

  const isPast = event ? new Date(event.startsAt).getTime() < Date.now() : false;
  const label = entry.status === 'cancelled' ? 'CANCELLED' : isPast ? 'PAST' : 'UPCOMING';
  const tone: PillTone = entry.status === 'cancelled' ? 'crit' : isPast ? 'neutral' : 'good';

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1, gap: 3 }}>
          <AppText variant="title" weight="sb" numberOfLines={1}>{event?.title ?? 'Booking'}</AppText>
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {event ? selectionLabel(event as EventDetail, entry.selection) : ''}
          </AppText>
        </View>
        <Pill tone={tone as any}>{label}</Pill>
      </View>
    </Card>
  );
}
