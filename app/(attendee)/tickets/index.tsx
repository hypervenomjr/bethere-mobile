import React from 'react';
import { View, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { Attendance, EventDetail } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Card, Pill, LoadingView, ErrorView, EmptyView } from '@/components/ui';
import { whenLabel } from '@/lib/format';

export function selectionLabel(event: EventDetail | undefined, sel: { tierId: string; addonIds: string[] }): string {
  if (!event) return '';
  const tier = event.tiers.find((t) => t.id === sel.tierId)?.name ?? 'Ticket';
  const addons = sel.addonIds
    .map((id) => event.addons.find((a) => a.id === id)?.name)
    .filter(Boolean);
  return [tier, ...addons].join(' + ');
}

export default function TicketsScreen() {
  const { skin, space } = useTokens();
  const router = useRouter();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => api.myTickets(),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <View style={{ padding: space.lg, flex: 1, gap: space.md }}>
        <View style={{ gap: space.xs }}>
          <AppText variant="micro" tone="accent">YOUR PLANS</AppText>
          <AppText variant="display">Tickets</AppText>
          <AppText variant="body" tone="muted">Everything you need to get in is here.</AppText>
        </View>
        {isPending ? (
          <LoadingView label="Loading tickets…" />
        ) : isError ? (
          <ErrorView onRetry={refetch} />
        ) : data.length === 0 ? (
          <EmptyView
            icon="ticket"
            title="No tickets yet"
            message="Join an event and your entry pass will show up here."
            actionLabel="Find an event"
            onAction={() => router.push('/(attendee)')}
          />
        ) : (
          <FlatList
            data={data}
            keyExtractor={(t) => t.id}
            contentContainerStyle={{ gap: space.md }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <TicketRow ticket={item} onPress={() => router.push(`/(attendee)/tickets/${item.id}`)} />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function TicketRow({ ticket, onPress }: { ticket: Attendance; onPress: () => void }) {
  const { space } = useTokens();
  const { data: event } = useQuery({
    queryKey: ['event', ticket.eventId],
    queryFn: () => api.getEvent(ticket.eventId),
  });
  const paid = ticket.status === 'paid';
  const checkedIn = ticket.status === 'checked_in';

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="title" weight="sb" numberOfLines={1}>{event?.title ?? 'Ticket'}</AppText>
            <AppText variant="label" tone="muted" numberOfLines={1}>{event ? `${whenLabel(event.startsAt)} · ${selectionLabel(event, ticket.selection)}` : ''}</AppText>
          </View>
          <Pill tone={checkedIn ? 'accent' : paid ? 'good' : 'neutral'}>
            {checkedIn ? 'INSIDE' : paid ? 'PAID' : 'RESERVED'}
          </Pill>
        </View>
      </Card>
    </Pressable>
  );
}
