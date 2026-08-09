import React from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { EventSummary } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Button, Card, Icon, Pill, LoadingView, ErrorView, EmptyView } from '@/components/ui';
import { AvatarMenu } from '@/components/AvatarMenu';
import { categoryIcon, whenLabel } from '@/lib/format';

export default function HostEventsScreen() {
  const { skin, space } = useTokens();
  const router = useRouter();
  const { data, isPending, isError, refetch, isRefetching } = useQuery({
    queryKey: ['hostedEvents'],
    queryFn: () => api.myHostedEvents(),
  });

  const events = [...(data ?? [])].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const upcomingCount = events.filter((event) => new Date(event.startsAt).getTime() >= Date.now()).length;

  if (isPending) return <Framed><LoadingView label="Loading your events..." /></Framed>;
  if (isError) return <Framed><ErrorView title="Couldn't load your events" onRetry={refetch} /></Framed>;

  const header = (
    <View style={{ gap: space.lg, paddingBottom: space.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: space.md, gap: space.xs }}>
          <AppText variant="micro" tone="accent">HOST SPACE</AppText>
          <AppText variant="display">Your events</AppText>
          <AppText variant="body" tone="muted">Plan the details, keep your people ready, and run the door with confidence.</AppText>
        </View>
        <AvatarMenu />
      </View>

      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Metric label="TOTAL" value={events.length} />
        <Metric label="UPCOMING" value={upcomingCount} />
      </View>

      <Button fullWidth onPress={() => router.push('/(host)/create')} iconRight={<Icon name="arrowRight" color={skin.accentInk} size={18} />}>
        Create an event
      </Button>

      {events.length > 0 ? <AppText variant="micro" tone="muted">YOUR PUBLISHED EVENTS</AppText> : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <FlatList
        data={events}
        keyExtractor={(event) => event.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={skin.accent} />}
        ListEmptyComponent={
          <EmptyView
            icon="plan"
            title="Nothing planned yet"
            message="Start with a name, time, and place. You can finish the details as you go."
            actionLabel="Create an event"
            onAction={() => router.push('/(host)/create')}
          />
        }
        renderItem={({ item }) => <HostEventCard event={item} onPress={() => router.push(`/(host)/event/${item.id}`)} />}
      />
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  const { skin, radii, space } = useTokens();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: skin.surfaceAlt,
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: skin.line,
        padding: space.md,
        gap: 2,
      }}
    >
      <AppText variant="micro" tone="muted">{label}</AppText>
      <AppText variant="h1" weight="xb" mono>{value}</AppText>
    </View>
  );
}

function HostEventCard({ event, onPress }: { event: EventSummary; onPress: () => void }) {
  const { skin, space, radii } = useTokens();

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}>
      <Card style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.md }}>
          <View
            style={{
              width: 54,
              height: 54,
              borderRadius: radii.md,
              backgroundColor: skin.chip,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={categoryIcon(event.category)} color={skin.accent} size={25} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="title" weight="sb" numberOfLines={1}>{event.title}</AppText>
            <AppText variant="label" tone="muted" numberOfLines={1}>{whenLabel(event.startsAt)} · {event.venue}</AppText>
          </View>
          <Icon name="arrowRight" color={skin.muted} size={18} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
            <Pill tone="good">PUBLISHED</Pill>
            <AppText variant="label" tone="muted">{event.goingCount} going</AppText>
          </View>
          <AppText variant="label" weight="sb" tone="accent">Open dashboard</AppText>
        </View>
      </Card>
    </Pressable>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin, space } = useTokens();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas, padding: space.lg }} edges={['top']}>
      {children}
    </SafeAreaView>
  );
}
