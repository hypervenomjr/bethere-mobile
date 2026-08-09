import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { CostBlock } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Card, ErrorView, Icon, LoadingView, Money, Pill } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';
import { whenLabel } from '@/lib/format';

export default function PlanningScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space } = useTokens();
  const [showSetup, setShowSetup] = useState(false);
  const event = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });
  const costs = useQuery({ queryKey: ['costSummary', id], queryFn: () => api.getCostSummary(id), enabled: !!id });
  if (event.isPending || costs.isPending) return <Frame><LoadingView label="Loading your dashboard..." /></Frame>;
  if (event.isError || costs.isError) return <Frame><ErrorView onRetry={() => { event.refetch(); costs.refetch(); }} /></Frame>;
  const summary = costs.data;
  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
    <HostHeader title={event.data.title} subtitle={`${whenLabel(event.data.startsAt)} · ${event.data.venue}`} />
    <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }}>
      <View style={{ gap: space.xs }}><AppText variant="micro" tone="accent">EVENT MONEY</AppText><AppText variant="h2">Know where you stand</AppText><AppText variant="body" tone="muted">See today's bookings, then the picture if every spot fills.</AppText></View>
      <MoneyCard title="Right now" subtitle="From actual bookings" block={summary.rightNow} />
      <MoneyCard title="If it fills up" subtitle="If remaining spots sell" block={summary.ifFull} />
      {summary.coveredBy != null ? <Card style={{ gap: space.sm }}><AppText variant="micro" tone="muted">SPENDING LIMIT</AppText><View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}><Pill tone={summary.coveredBy >= 0 ? 'good' : 'crit'}>{summary.coveredBy >= 0 ? 'ON TRACK' : 'OVER LIMIT'}</Pill><AppText variant="body" weight="sb">{summary.coveredBy >= 0 ? "You're covered by " : 'Over budget by '}<Money paise={Math.abs(summary.coveredBy)} variant="body" weight="b" /></AppText></View>{summary.budget != null ? <AppText variant="label" tone="muted">Spending limit: <Money paise={summary.budget} variant="label" /></AppText> : null}</Card> : null}
      <Card style={{ gap: space.sm }}><Pressable onPress={() => setShowSetup((open) => !open)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><AppText variant="title" weight="sb">Setup</AppText><AppText variant="body" tone="muted">Raw numbers behind the estimate.</AppText></View><Icon name={showSetup ? 'minus' : 'plus'} color={skin.accent} size={20} /></Pressable>{showSetup ? <MoneyBlock block={summary.planned} /> : null}</Card>
    </ScrollView>
  </SafeAreaView>;
}

function MoneyCard({ title, subtitle, block }: { title: string; subtitle: string; block: CostBlock }) { const { space } = useTokens(); return <Card style={{ gap: space.md }}><View><AppText variant="micro" tone="accent">{title.toUpperCase()}</AppText><AppText variant="body" tone="muted">{subtitle}</AppText></View><MoneyBlock block={block} /></Card>; }
function MoneyBlock({ block }: { block: CostBlock }) { const { space } = useTokens(); return <View style={{ gap: space.sm }}><Row label="Money in" value={block.revenue} /><Row label="Your cost" value={block.cost} /><View style={{ height: 1, backgroundColor: useTokens().skin.line }} /><Row label="Net" value={block.net} strong /></View>; }
function Row({ label, value, strong = false }: { label: string; value: number; strong?: boolean }) { return <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><AppText variant={strong ? 'title' : 'body'} weight={strong ? 'sb' : 'm'}>{label}</AppText><Money paise={value} variant={strong ? 'title' : 'body'} weight="b" tone={strong && value < 0 ? 'crit' : 'ink'} /></View>; }
function Frame({ children }: { children: React.ReactNode }) { const { skin } = useTokens(); return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>; }
