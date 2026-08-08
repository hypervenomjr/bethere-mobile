import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { PlanningView, PlanningTierRow, PlanningAddonRow } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Money, Icon, Divider, LoadingView, ErrorView } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

const STEP = 1000; // ₹10 per tap

export default function InventoryScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii, semantic } = useTokens();
  const qc = useQueryClient();

  const eventQ = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });
  const planQ = useQuery({ queryKey: ['planning', id], queryFn: () => api.getPlanningView(id), enabled: !!id });

  const baseline = useRef<{ c: number; p: number } | null>(null);
  const [unit, setUnit] = useState<number | null>(null);

  useEffect(() => {
    if (planQ.data && baseline.current === null) {
      baseline.current = { c: planQ.data.estimate.committedCost, p: planQ.data.estimate.projectedCost };
    }
  }, [planQ.data]);

  const target = planQ.data?.addons[0];
  const mut = useMutation({
    mutationFn: (np: number) => api.setAddonUnitCost(id, target!.id, np),
    onSuccess: (pv: PlanningView) => qc.setQueryData(['planning', id], pv),
  });

  if (planQ.isPending) return <Framed><LoadingView label="Loading inventory…" /></Framed>;
  if (planQ.isError) return <Framed><ErrorView onRetry={planQ.refetch} /></Framed>;

  const p = planQ.data;
  const currentUnit = unit ?? target?.unitCostPaise ?? 0;
  const edited = baseline.current !== null && p.estimate.committedCost !== baseline.current.c;
  const deltaC = baseline.current ? p.estimate.committedCost - baseline.current.c : 0;
  const deltaP = baseline.current ? p.estimate.projectedCost - baseline.current.p : 0;

  const onStep = (dir: number) => {
    const nv = Math.max(0, currentUnit + dir * STEP);
    setUnit(nv);
    if (target) mut.mutate(nv);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title="Inventory" subtitle={`${eventQ.data?.title ?? ''} · editable live`} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        {/* Tiers */}
        <AppText variant="micro" tone="muted">TIERS</AppText>
        <Card>
          {p.tiers.map((t, i) => (
            <React.Fragment key={t.id}>
              {i > 0 && <Divider />}
              <TierRow tier={t} />
            </React.Fragment>
          ))}
        </Card>

        {/* Add-ons */}
        <AppText variant="micro" tone="muted">ADD-ONS</AppText>
        <Card>
          {/* Editable target addon */}
          {target && (
            <View style={{ backgroundColor: skin.chip, borderColor: skin.accent, borderWidth: 1.5, borderRadius: radii.md, padding: space.md, gap: space.md }}>
              <Row>
                <AppText variant="title" weight="sb">{target.name}</AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <AppText variant="label" mono tone="muted">sells </AppText>
                  <Money paise={target.pricePaise} variant="label" tone="muted" />
                  <AppText variant="label" mono tone="muted"> · {target.claimants} claimed</AppText>
                </View>
              </Row>
              <Row>
                <AppText variant="micro" tone="muted">CATERER UNIT COST</AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                  <StepBtn sym="minus" onPress={() => onStep(-1)} />
                  <Money paise={currentUnit} variant="h2" weight="b" tone="accent" />
                  <StepBtn sym="plus" accent onPress={() => onStep(1)} />
                </View>
              </Row>
              {edited && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: skin.surface, borderRadius: radii.sm, padding: space.md }}>
                  <Icon name="arrowUp" color={semantic.good} size={16} />
                  <View style={{ flex: 1 }}>
                    <AppText variant="body" weight="sb">Estimate moved — live</AppText>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                      <AppText variant="label" mono tone="good">committed {deltaC >= 0 ? '+' : ''}</AppText>
                      <Money paise={deltaC} variant="label" tone="good" />
                      <AppText variant="label" mono tone="good"> · projected {deltaP >= 0 ? '+' : ''}</AppText>
                      <Money paise={deltaP} variant="label" tone="good" />
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}
          {/* Remaining addons */}
          {p.addons.slice(1).map((a) => (
            <React.Fragment key={a.id}>
              <Divider />
              <AddonRow addon={a} />
            </React.Fragment>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function StepBtn({ sym, accent, onPress }: { sym: 'plus' | 'minus'; accent?: boolean; onPress: () => void }) {
  const { skin, radii } = useTokens();
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 30,
        height: 30,
        borderRadius: radii.sm,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: accent ? skin.accent : skin.surface,
        borderWidth: accent ? 0 : 1,
        borderColor: skin.line,
      }}
    >
      <Icon name={sym} color={accent ? skin.accentInk : skin.ink} size={14} strokeWidth={2.4} />
    </Pressable>
  );
}

function TierRow({ tier }: { tier: PlanningTierRow }) {
  return (
    <Row>
      <View>
        <AppText variant="title" weight="sb">{tier.name}</AppText>
        <AppText variant="label" tone="muted">{tier.claimed}/{tier.stock} claimed</AppText>
      </View>
      {tier.pricePaise === 0 ? (
        <AppText variant="title" weight="b" mono tone="good">FREE</AppText>
      ) : (
        <Money paise={tier.pricePaise} variant="title" weight="b" />
      )}
    </Row>
  );
}

function AddonRow({ addon }: { addon: PlanningAddonRow }) {
  return (
    <Row>
      <View>
        <AppText variant="title" weight="sb">{addon.name}</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <AppText variant="label" tone="muted">unit </AppText>
          <Money paise={addon.unitCostPaise} variant="label" tone="muted" />
        </View>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Money paise={addon.pricePaise} variant="title" weight="b" />
        <AppText variant="label" mono tone="muted">{addon.claimants} claimed</AppText>
      </View>
    </Row>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin } = useTokens();
  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>;
}

function Card({ children }: { children: React.ReactNode }) {
  const { skin, space, radii } = useTokens();
  return (
    <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, gap: space.md }}>
      {children}
    </View>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>{children}</View>;
}
