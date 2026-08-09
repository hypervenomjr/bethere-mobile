import React from 'react';
import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { Attendance, EventDetail } from '@/lib/api/types';
import { AppText, Card, Money, Pill, type PillTone, LoadingView, ErrorView, EmptyView, Screen } from '@/components/ui';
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
    <Screen scroll contentContainerStyle={{ gap: space.md, paddingBottom: space.xxl }}>
      <View style={{ gap: space.xs }}>
        <AppText variant="micro" tone="accent">YOUR SPACE</AppText>
        <AppText variant="display">Profile</AppText>
        <AppText variant="body" tone="muted">Your account details and every event you have booked.</AppText>
      </View>

      <AccountForm />

      <View style={{ gap: space.xs, marginTop: space.sm }}>
        <AppText variant="micro" tone="accent">YOUR BOOKINGS</AppText>
        <AppText variant="h2">Booking history</AppText>
        <AppText variant="body" tone="muted">Past, cancelled, and upcoming bookings all live here.</AppText>
      </View>

      {isPending ? (
        <LoadingView label="Loading your bookings..." />
      ) : isError ? (
        <ErrorView title="Couldn't load your bookings" onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyView icon="ticket" title="No bookings yet" message="Events you book will appear here." />
      ) : (
        <View style={{ gap: space.md }}>
          {data.map((entry) => <HistoryRow key={entry.id} entry={entry} />)}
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
  const label = entry.status === 'cancelled' ? 'Cancelled' : isPast ? 'Past' : 'Coming up';
  const tone: PillTone = entry.status === 'cancelled' ? 'crit' : isPast ? 'neutral' : 'good';
  const total = event ? bookingTotal(event, entry) : 0;

  return (
    <Card style={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.md }}>
        <View style={{ flex: 1, gap: 3 }}>
          <AppText variant="title" weight="sb" numberOfLines={1}>{event?.title ?? 'Your booking'}</AppText>
          <AppText variant="label" tone="muted" numberOfLines={1}>{event ? eventDate(event.startsAt) : 'Loading event details...'}</AppText>
        </View>
        <Pill tone={tone}>{label}</Pill>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.md }}>
        <AppText variant="body" tone="muted" numberOfLines={1} style={{ flex: 1 }}>
          {event ? selectionLabel(event, entry.selection) : ''}
        </AppText>
        {event ? <Money paise={total} variant="title" weight="b" /> : null}
      </View>
    </Card>
  );
}

function bookingTotal(event: EventDetail, entry: Attendance): number {
  const tier = event.tiers.find((candidate) => candidate.id === entry.selection.tierId);
  const extras = entry.selection.addonIds
    .filter((id) => !tier?.includedAddonIds.includes(id))
    .map((id) => event.addons.find((addon) => addon.id === id)?.pricePaise ?? 0)
    .reduce((sum, price) => sum + price, 0);
  return (tier?.pricePaise ?? 0) + extras;
}

function eventDate(startsAt: string): string {
  const date = new Date(startsAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
