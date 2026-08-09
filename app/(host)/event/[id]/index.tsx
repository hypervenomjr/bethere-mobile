import React from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { useTokens } from '@/theme/ThemeProvider';
import {
  AppText,
  Bar,
  Money,
  Pill,
  Divider,
  LoadingView,
  ErrorView,
} from '@/components/ui';
import type { BarTone } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';
import { whenLabel } from '@/lib/format';

export default function PlanningScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();

  const eventQ = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });
  const planQ = useQuery({ queryKey: ['planning', id], queryFn: () => api.getPlanningView(id), enabled: !!id });

  if (planQ.isPending || eventQ.isPending) return <Framed><LoadingView label="Loading plan…" /></Framed>;
  if (planQ.isError) return <Framed><ErrorView onRetry={planQ.refetch} /></Framed>;

  const p = planQ.data;
  const event = eventQ.data;
  const e = p.estimate;
  const revMax = Math.max(e.plannedRevenue, e.projectedRevenue, 1);
  const costMax = Math.max(e.plannedCost, e.projectedCost, 1);
  const covered = p.withinBudget;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title={event?.title ?? 'Event plan'} subtitle={event ? `${whenLabel(event.startsAt)} · ${event.venue}` : undefined} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        <Card>
          <Row>
            <AppText variant="micro" tone="muted">HOW IT IS GOING</AppText>
            <Pill tone="accent">LIVE PLAN</Pill>
          </Row>
          <View style={{ gap: 1 }}>
            <AppText variant="label" tone="muted">Projected balance</AppText>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <AppText variant="display" mono tone={e.coverage >= 0 ? 'good' : 'crit'}>{e.coverage >= 0 ? '+' : ''}</AppText>
              <Money paise={e.coverage} variant="display" tone={e.coverage >= 0 ? 'good' : 'crit'} />
            </View>
          </View>
          <Divider />
          <Group label="MONEY COMING IN">
            <BarRow label="Planned" paise={e.plannedRevenue} ratio={e.plannedRevenue / revMax} tone="barGhost" />
            <BarRow label="Committed" paise={e.committedRevenue} ratio={e.committedRevenue / revMax} tone="bar" />
            <BarRow label="Projected" paise={e.projectedRevenue} ratio={e.projectedRevenue / revMax} tone="accent" />
          </Group>
          <Divider />
          <Group label="MONEY GOING OUT">
            <BarRow label="Planned" paise={e.plannedCost} ratio={e.plannedCost / costMax} tone="barGhost" />
            <BarRow label="Committed" paise={e.committedCost} ratio={e.committedCost / costMax} tone="bar" />
            <BarRow label="Projected" paise={e.projectedCost} ratio={e.projectedCost / costMax} tone="accent" />
          </Group>
        </Card>

        <Card>
          <Row>
            <AppText variant="micro" tone="muted">SPENDING LIMIT</AppText>
            {p.budgetPaise > 0 ? <Money paise={p.budgetPaise} variant="body" weight="m" tone="muted" /> : <Pill tone="neutral">NOT SET</Pill>}
          </Row>
          {p.budgetPaise > 0 ? (
            <>
              <Bar ratio={e.projectedCost / p.budgetPaise} tone={covered ? 'good' : 'warn'} height={11} />
              <Row>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                  <Pill tone={covered ? 'good' : 'crit'}>{covered ? 'ON TRACK' : 'OVER LIMIT'}</Pill>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Money paise={p.budgetRemaining} variant="label" weight="b" tone={covered ? 'good' : 'crit'} />
                    <AppText variant="label" tone="muted"> left</AppText>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <AppText variant="label" tone="muted">planned spend </AppText>
                  <Money paise={e.projectedCost} variant="label" weight="m" tone="muted" />
                </View>
              </Row>
            </>
          ) : (
            <AppText variant="body" tone="muted">Add a spending limit when you are ready to track whether the event is on budget.</AppText>
          )}
        </Card>

        <Card>
          <AppText variant="micro" tone="muted">EXTRAS PEOPLE PICKED</AppText>
          {p.addons.length > 0 ? (
            <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.sm }}>
              {p.addons.map((a) => (
                <View key={a.id} style={{ flex: 1, backgroundColor: skin.surfaceAlt, borderRadius: radii.md, padding: space.md, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
                    <AppText variant="h1" weight="b" mono>{a.claimants}</AppText>
                    <AppText variant="label" tone="muted">picked</AppText>
                  </View>
                  <AppText variant="micro" tone="accent">{a.name.toUpperCase()}</AppText>
                </View>
              ))}
            </View>
          ) : <AppText variant="body" tone="muted">No extras added yet.</AppText>}
        </Card>

      </ScrollView>
    </SafeAreaView>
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

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  const { space } = useTokens();
  return (
    <View style={{ gap: space.sm }}>
      <AppText variant="micro" tone="muted">{label}</AppText>
      {children}
    </View>
  );
}

function BarRow({ label, paise, ratio, tone }: { label: string; paise: number; ratio: number; tone: BarTone | 'barGhost' }) {
  const { skin } = useTokens();
  const ghost = tone === 'barGhost';
  return (
    <View style={{ gap: 5 }}>
      <Row>
        <AppText variant="label" mono tone="muted">{label}</AppText>
        <Money paise={paise} variant="label" weight="m" />
      </Row>
      {ghost ? (
        <View style={{ height: 8, borderRadius: 999, backgroundColor: skin.barGhost }} />
      ) : (
        <Bar ratio={ratio} tone={tone as BarTone} height={8} />
      )}
    </View>
  );
}
