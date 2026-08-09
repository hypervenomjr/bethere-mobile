import React, { useEffect } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { Tier, Addon } from '@/lib/api/types';
import { useCart, selectTotalPaise } from '@/store/cart';
import { useTokens } from '@/theme/ThemeProvider';
import {
  AppText,
  Button,
  Icon,
  Money,
  LoadingView,
  ErrorView,
  Banner,
} from '@/components/ui';
import { categoryLabel, whenLabel } from '@/lib/format';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();
  const router = useRouter();
  const qc = useQueryClient();
  const cart = useCart();
  const [soldOut, setSoldOut] = React.useState(false);

  useEffect(() => {
    if (id) cart.reset(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['event', id],
    queryFn: () => api.getEvent(id),
    enabled: !!id,
  });

  const rsvp = useMutation({
    mutationFn: () => api.rsvp(id, { tierId: cart.tierId!, addonIds: cart.addonIds }),
    onSuccess: (att) => {
      const owed = data ? selectTotalPaise(data)(cart) : 0;
      cart.clear();
      qc.invalidateQueries({ queryKey: ['tickets'] });
      if (owed > 0) router.replace(`/(attendee)/event/${id}/checkout?att=${att.id}`);
      else router.replace('/(attendee)/tickets');
    },
    onError: () => setSoldOut(true),
  });

  if (isPending) return <Framed><LoadingView label="Loading event…" /></Framed>;
  if (isError) return <Framed><ErrorView onRetry={refetch} /></Framed>;

  const total = selectTotalPaise(data)(cart);
  const canRsvp = !!cart.tierId;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: skin.chip, padding: space.lg, minHeight: 130, justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              style={{ backgroundColor: skin.surface, borderRadius: radii.pill, padding: 8 }}
            >
              <Icon name="chevronLeft" size={18} />
            </Pressable>
            <View style={{ backgroundColor: skin.accent, borderRadius: radii.pill, paddingHorizontal: space.md, paddingVertical: 4 }}>
              <AppText variant="micro" tone="inverse">{categoryLabel(data.category)}</AppText>
            </View>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Icon name={data.category === 'party' ? 'party' : 'ticket'} color={skin.accent} size={40} />
          </View>
        </View>

        <View style={{ paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.xs }}>
          <AppText variant="micro" tone="accent">YOUR NEXT PLAN</AppText>
          <AppText variant="h1" weight="xb">{data.title}</AppText>
          <AppText variant="label" tone="muted">{whenLabel(data.startsAt)} · {data.venue}</AppText>
          {data.description ? <AppText variant="body" tone="muted">{data.description}</AppText> : null}
        </View>

        <Section title="HOW DO YOU WANT TO JOIN?" subtitle="Pick one option to save your spot.">
          {data.tiers.map((t) => (
            <TierRow key={t.id} tier={t} selected={cart.tierId === t.id} onPress={() => cart.setTier(t.id)} />
          ))}
        </Section>

        {data.addons.length > 0 && (
          <Section title="MAKE IT YOURS" subtitle="Extras are optional.">
            {data.addons.map((a) => (
              <AddonRow key={a.id} addon={a} checked={cart.addonIds.includes(a.id)} onPress={() => cart.toggleAddon(a.id)} />
            ))}
          </Section>
        )}

        {soldOut && (
          <View style={{ paddingHorizontal: space.lg, paddingTop: space.sm }}>
            <Banner tone="crit" message="Couldn’t complete your RSVP — an option may have just sold out. Try again." />
          </View>
        )}
        <View style={{ height: space.lg }} />
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: space.lg,
          paddingTop: space.md,
          paddingBottom: space.sm,
          backgroundColor: skin.surface,
          borderTopWidth: 1,
          borderTopColor: skin.line,
        }}
      >
        <View>
          <AppText variant="micro" tone="muted">YOUR TOTAL</AppText>
          <Money paise={total} variant="h1" weight="b" />
        </View>
        <Button
          onPress={() => { setSoldOut(false); rsvp.mutate(); }}
          disabled={!canRsvp}
          loading={rsvp.isPending}
          iconRight={<Icon name="arrowRight" color={skin.accentInk} size={17} />}
        >
          RSVP
        </Button>
      </View>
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

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const { space } = useTokens();
  return (
    <View style={{ paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.sm }}>
      <AppText variant="micro" tone="muted">{title}</AppText>
      {subtitle ? <AppText variant="body" tone="muted">{subtitle}</AppText> : null}
      {children}
    </View>
  );
}

function TierRow({ tier, selected, onPress }: { tier: Tier; selected: boolean; onPress: () => void }) {
  const { skin, space, radii } = useTokens();
  const free = tier.pricePaise === 0;
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        backgroundColor: skin.surface,
        borderRadius: radii.md,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? skin.accent : skin.line,
        padding: space.md,
      }}
    >
      <View
        style={{
          width: 21,
          height: 21,
          borderRadius: radii.pill,
          borderWidth: 2,
          borderColor: selected ? skin.accent : skin.line,
          backgroundColor: selected ? skin.accent : 'transparent',
        }}
      />
      <View style={{ flex: 1 }}>
        <AppText variant="title" weight="sb">{tier.name}</AppText>
        <AppText variant="label" tone="muted">{tier.remaining} spots left</AppText>
      </View>
      {free ? (
        <AppText variant="title" weight="b" mono tone="good">FREE</AppText>
      ) : (
        <Money paise={tier.pricePaise} variant="title" weight="b" />
      )}
    </Pressable>
  );
}

function AddonRow({ addon, checked, onPress }: { addon: Addon; checked: boolean; onPress: () => void }) {
  const { skin, space, radii } = useTokens();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        backgroundColor: skin.surface,
        borderRadius: radii.md,
        borderWidth: checked ? 2 : 1,
        borderColor: checked ? skin.accent : skin.line,
        padding: space.md,
      }}
    >
      <View
        style={{
          width: 21,
          height: 21,
          borderRadius: 7,
          borderWidth: checked ? 0 : 2,
          borderColor: skin.line,
          backgroundColor: checked ? skin.accent : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked && <Icon name="check" color={skin.accentInk} size={13} strokeWidth={3} />}
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="title" weight="sb">{addon.name}</AppText>
        <AppText variant="label" tone="muted">{addon.remaining} available</AppText>
      </View>
      <Money paise={addon.pricePaise} variant="title" weight="b" />
    </Pressable>
  );
}
