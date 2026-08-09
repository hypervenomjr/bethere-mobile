import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { selectTotalPaise } from '@/store/cart';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Button, Icon, Money, Divider, LoadingView, ErrorView, Banner } from '@/components/ui';
import { selectionLabel } from '../../tickets/index';

export default function CheckoutScreen() {
  const { id, att } = useLocalSearchParams<{ id: string; att: string }>();
  const { skin, space, radii, semantic } = useTokens();
  const router = useRouter();
  const qc = useQueryClient();
  const [failed, setFailed] = useState(false);

  const ticketQ = useQuery({ queryKey: ['ticket', att], queryFn: () => api.getTicket(att), enabled: !!att });
  const eventQ = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });

  const pay = useMutation({
    mutationFn: async () => {
      const order = await api.createPaymentOrder(att);
      // In production the Razorpay checkout sheet returns these; mocked here.
      return api.verifyCheckout({
        attendanceId: att,
        razorpayPaymentId: `pay_${order.id}`,
        razorpayOrderId: order.razorpayOrderId,
        razorpaySignature: 'mock_signature',
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['ticket', att] });
      router.replace(`/(attendee)/tickets/${att}`);
    },
    onError: () => setFailed(true),
  });

  if (ticketQ.isPending || eventQ.isPending) return <Framed><LoadingView label="Loading checkout…" /></Framed>;
  if (ticketQ.isError || eventQ.isError) return <Framed><ErrorView onRetry={() => { ticketQ.refetch(); eventQ.refetch(); }} /></Framed>;

  const event = eventQ.data;
  const ticket = ticketQ.data;
  const total = selectTotalPaise(event)(ticket.selection);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Pressable onPress={() => router.back()} hitSlop={10}><Icon name="chevronLeft" size={20} /></Pressable>
          <AppText variant="h2">Review your booking</AppText>
        </View>

        <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, gap: space.md }}>
          <View style={{ gap: 2 }}>
            <AppText variant="micro" tone="accent">YOU'RE JOINING</AppText>
            <AppText variant="title" weight="b">{event.title}</AppText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="body" tone="muted">{selectionLabel(event, ticket.selection)}</AppText>
            <Money paise={total} variant="body" weight="b" />
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText variant="title" weight="b">Amount to pay</AppText>
            <Money paise={total} variant="h1" weight="b" />
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Icon name="check" color={semantic.good} size={16} strokeWidth={2.6} />
          <AppText variant="label" tone="muted">Pay securely with UPI, cards, or netbanking.</AppText>
        </View>

        {failed && <Banner tone="crit" message="Payment couldn’t be completed. No money was charged — try again." />}
      </ScrollView>

      <View style={{ padding: space.lg, borderTopWidth: 1, borderTopColor: skin.line, backgroundColor: skin.surface }}>
        <Button fullWidth loading={pay.isPending} onPress={() => { setFailed(false); pay.mutate(); }}>
          Pay <Money paise={total} tone="inverse" />
        </Button>
      </View>
    </SafeAreaView>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin } = useTokens();
  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>;
}
