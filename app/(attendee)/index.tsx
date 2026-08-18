import React, { useState } from 'react';
import { View, FlatList, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { EventSummary } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import {
  AppText,
  Card,
  Icon,
  Money,
  Pill,
  LoadingView,
  ErrorView,
  EmptyView,
} from '@/components/ui';
import { AvatarMenu } from '@/components/AvatarMenu';
import { categoryIcon, whenLabel } from '@/lib/format';

const FILTERS = ['All', 'Parties', 'Turf', 'Movies'] as const;
const FILTER_CATEGORY: Record<string, string | null> = {
  All: null,
  Parties: 'party',
  Turf: 'turf',
  Movies: 'movie',
};

export default function DiscoverScreen() {
  const { skin, space, radii } = useTokens();
  const router = useRouter();
  const [active, setActive] = useState<string>('All');

  const { data, isPending, isError, refetch, isRefetching } = useQuery({
    queryKey: ['events'],
    queryFn: () => api.listOpenEvents(),
  });
  const { data: tickets, isPending: ticketsPending, isError: ticketsError, refetch: refetchTickets } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => api.myTickets(),
  });

  const pending = isPending || ticketsPending;
  const failed = isError || ticketsError;
  const refetchAll = () => {
    refetch();
    refetchTickets();
  };
  const goingEventIds = new Set((tickets ?? []).map((t) => t.eventId));
  const openEvents = data?.filter((e) => !goingEventIds.has(e.id)) ?? [];

  const header = (
    <View style={{ gap: space.md, paddingBottom: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: space.md }}>
            <AppText variant="micro" tone="accent">MAKE A PLAN</AppText>
            <AppText variant="display">Discover</AppText>
            <AppText variant="body" tone="muted">Find something worth showing up for.</AppText>
          </View>
          <AvatarMenu />
        </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          backgroundColor: skin.surfaceAlt,
          borderRadius: radii.md,
          paddingHorizontal: space.md,
          height: 46,
        }}
      >
        <Icon name="search" color={skin.muted} size={18} />
        <AppText variant="body" tone="muted">Search events</AppText>
      </View>

      <AppText variant="micro" tone="muted">WHAT ARE YOU IN THE MOOD FOR?</AppText>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {FILTERS.map((f) => {
          const on = f === active;
          return (
            <Pressable
              key={f}
              onPress={() => setActive(f)}
              style={{
                backgroundColor: on ? skin.accent : skin.chip,
                borderRadius: radii.pill,
                paddingHorizontal: space.md,
                paddingVertical: space.sm,
              }}
            >
              <AppText variant="label" weight="sb" tone={on ? 'inverse' : 'ink'}>{f}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  let body: React.ReactNode;
  if (pending) {
    body = <LoadingView label="Loading events…" />;
  } else if (failed) {
    body = <ErrorView onRetry={refetchAll} />;
  } else if (openEvents.length === 0) {
    body = <EmptyView icon="search" title="No events yet" message="Pull to refresh to check again." />;
  } else {
    const cat = FILTER_CATEGORY[active];
    const shown = cat ? openEvents.filter((e) => e.category === cat) : openEvents;
    body = (
      <FlatList
        data={shown}
        keyExtractor={(e) => e.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ padding: space.lg, gap: space.md }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetchAll} tintColor={skin.accent} />
        }
        ListEmptyComponent={
          <EmptyView icon="search" title={`No ${active.toLowerCase()} right now`} message="Try another filter." />
        }
        renderItem={({ item }) => <EventCard event={item} onPress={() => router.push(`/(attendee)/event/${item.id}`)} />}
      />
    );
  }

  // When loading/empty/error, still show the header above the state view.
  if (pending || failed || (openEvents && openEvents.length === 0)) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
        <View style={{ padding: space.lg, flex: 1 }}>
          {header}
          <View style={{ flex: 1 }}>{body}</View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      {body}
    </SafeAreaView>
  );
}

function EventCard({ event, onPress }: { event: EventSummary; onPress: () => void }) {
  const { skin, space, radii } = useTokens();

  let stat: { label: string; tone: 'accent' | 'neutral' };
  if (event.visibility === 'code_only') stat = { label: 'CODE ONLY', tone: 'neutral' };
  else if (event.spots) stat = { label: `${event.spots.taken}/${event.spots.total} SPOTS`, tone: 'accent' };
  else stat = { label: `${event.goingCount} GOING`, tone: 'accent' };

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>
      <Card row>
        <View
          style={{
            width: 58,
            height: 58,
            borderRadius: radii.md,
            backgroundColor: skin.chip,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={categoryIcon(event.category)} color={skin.accent} size={26} />
        </View>
        <View style={{ flex: 1, marginLeft: space.md, gap: 3 }}>
        <AppText variant="title" weight="sb" numberOfLines={1}>{event.title}</AppText>
          <AppText variant="label" tone="muted">{whenLabel(event.startsAt)} · {event.venue}</AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: 2 }}>
            <Pill tone={stat.tone}>{stat.label}</Pill>
            {event.fromPaise > 0 && (
              <AppText variant="label" weight="b" mono>from <Money paise={event.fromPaise} /></AppText>
            )}
          </View>
        </View>
        <Icon name="arrowRight" color={skin.muted} size={18} />
      </Card>
    </Pressable>
  );
}
