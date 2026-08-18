import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { selectTotalPaise } from '@/store/cart';
import { useTokens } from '@/theme/ThemeProvider';
import {
  AppText,
  Icon,
  Money,
  Pill,
  Divider,
  LoadingView,
  ErrorView,
} from '@/components/ui';
import { QRBadge } from '@/components/QRBadge';
import { selectionLabel } from './index';

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { skin, space, radii, semantic } = useTokens();
  const router = useRouter();

  const ticketQ = useQuery({ queryKey: ['ticket', id], queryFn: () => api.getTicket(id), enabled: !!id });
  const ticket = ticketQ.data;
  const [doorToken, setDoorToken] = useState<string | null>(null);
  const eventQ = useQuery({
    queryKey: ['event', ticket?.eventId],
    queryFn: () => api.getEvent(ticket!.eventId),
    enabled: !!ticket,
  });
  useEffect(() => {
    let active = true;
    const refresh = async () => { try { const token = await api.getDoorToken(id); if (active) setDoorToken(token.payload); } catch {} };
    if (id) {
      void refresh();
      const interval = setInterval(() => void refresh(), 30_000);
      return () => { active = false; clearInterval(interval); };
    }
    return () => { active = false; };
  }, [id]);

  if (ticketQ.isPending) return <Framed><LoadingView label="Loading ticket…" /></Framed>;
  if (ticketQ.isError) return <Framed><ErrorView onRetry={ticketQ.refetch} /></Framed>;
  if (!ticket) return <Framed><LoadingView label="Loading ticket…" /></Framed>;

  const event = eventQ.data;
  const total = event ? selectTotalPaise(event)(ticket.selection) : 0;
  const checkedIn = ticket.status === 'checked_in';
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Pressable onPress={() => router.back()} hitSlop={10}><Icon name="chevronLeft" size={20} /></Pressable>
          <AppText variant="h2">Your entry pass</AppText>
        </View>

        {/* Ticket card */}
        <View
          style={{
            backgroundColor: skin.surface,
            borderRadius: radii.xl,
            borderWidth: 1,
            borderColor: skin.line,
            padding: space.lg,
            alignItems: 'center',
            gap: space.md,
          }}
        >
          <AppText variant="micro" tone="accent">SHOW THIS AT THE DOOR</AppText>
          <AppText variant="title" weight="b" style={{ textAlign: 'center' }}>{event?.title ?? 'Your event'}</AppText>
          <View
            style={{
              padding: space.md,
              borderRadius: radii.lg,
              borderWidth: 1,
              borderColor: skin.line,
            }}
          >
            {doorToken ? <QRBadge size={172} value={doorToken} /> : <LoadingView label="Preparing your pass..." />}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: semantic.good }} />
            <AppText variant="micro" tone="muted">This code refreshes automatically</AppText>
          </View>

          <Divider />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="body" weight="sb" numberOfLines={1}>{selectionLabel(event, ticket.selection)}</AppText>
              <AppText variant="label" tone="muted">One guest</AppText>
            </View>
            <Pill tone={ticket.status === 'paid' || checkedIn ? 'good' : 'neutral'}>
              {checkedIn ? 'CHECKED IN' : ticket.status === 'paid' ? 'PAID' : 'RESERVED'}
            </Pill>
          </View>
        </View>

        {/* Check-in status */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.md,
            backgroundColor: skin.surfaceAlt,
            borderRadius: radii.lg,
            padding: space.md,
          }}
        >
          <Icon name="scan" color={checkedIn ? semantic.good : skin.muted} size={22} />
          <View style={{ flex: 1 }}>
          <AppText variant="body" weight="sb">{checkedIn ? 'You are checked in' : 'Ready when you are'}</AppText>
          <AppText variant="label" tone="muted">{checkedIn ? 'Enjoy the event.' : 'Show your code when you arrive.'}</AppText>
          </View>
          {event && total > 0 && <Money paise={total} variant="body" weight="b" tone="muted" />}
        </View>

        {ticket.doorGranted && (
          <Pressable
            onPress={() => router.push(`/(attendee)/event/${ticket.eventId}/door`)}
            style={{
              flexDirection: 'row', alignItems: 'center', gap: space.md,
              backgroundColor: skin.chip, borderRadius: radii.lg, padding: space.md,
            }}
          >
            <Icon name="scan" color={skin.accent} size={22} />
            <View style={{ flex: 1 }}>
              <AppText variant="body" weight="sb">You're on door duty</AppText>
              <AppText variant="label" tone="muted">Scan guests in, or look them up manually.</AppText>
            </View>
            <Icon name="arrowRight" color={skin.muted} size={18} />
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin } = useTokens();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      {children}
    </SafeAreaView>
  );
}
