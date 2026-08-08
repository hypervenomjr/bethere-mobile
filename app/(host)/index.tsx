import React from 'react';
import { View, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { EventSummary } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Card, Icon, Pill, LoadingView, ErrorView, EmptyView } from '@/components/ui';
import { categoryIcon, whenLabel } from '@/lib/format';

export default function HostEventsScreen() {
  const { skin, space, radii } = useTokens();
  const router = useRouter();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['hostedEvents'],
    queryFn: () => api.myHostedEvents(),
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <View style={{ padding: space.lg, flex: 1, gap: space.md }}>
        <View style={{ gap: 2 }}>
          <AppText variant="label" tone="muted">Planning</AppText>
          <AppText variant="display">Your events</AppText>
        </View>
        {isPending ? (
          <LoadingView label="Loading events…" />
        ) : isError ? (
          <ErrorView onRetry={refetch} />
        ) : data.length === 0 ? (
          <EmptyView icon="plan" title="No events yet" message="Create an event to start planning." actionLabel="Create event" onAction={() => router.push('/(host)/create')} />
        ) : (
          <FlatList
            data={data}
            keyExtractor={(e) => e.id}
            contentContainerStyle={{ gap: space.md }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <HostEventCard event={item} onPress={() => router.push(`/(host)/event/${item.id}`)} />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function HostEventCard({ event, onPress }: { event: EventSummary; onPress: () => void }) {
  const { skin, space, radii } = useTokens();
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
          <View style={{ flexDirection: 'row', marginTop: 2 }}>
            <Pill tone="good">LIVE</Pill>
          </View>
        </View>
        <Icon name="arrowRight" color={skin.muted} size={18} />
      </Card>
    </Pressable>
  );
}
