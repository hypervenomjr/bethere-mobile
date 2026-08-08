import React, { useState } from 'react';
import { View, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { DoorScanResult } from '@/lib/api/client';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Bar, Button, Icon, Divider } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

const DEMO_TOKEN = 'tok_priya';

export default function DoorScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii, semantic } = useTokens();
  const [log, setLog] = useState<DoorScanResult[]>([]);

  const scan = useMutation({
    mutationFn: () => api.scanDoor(id, DEMO_TOKEN),
    onSuccess: (r) => setLog((prev) => [r, ...prev].slice(0, 6)),
  });

  const admitted = 142 + log.filter((r) => r.status === 'admitted').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title="Door" subtitle="Point at a guest’s rotating QR to admit" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        {/* Progress */}
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: skin.line, padding: space.md, gap: space.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="micro" tone="muted">CHECKED IN</AppText>
            <AppText variant="body" weight="b" mono>{admitted} / 260</AppText>
          </View>
          <Bar ratio={admitted / 260} tone="good" height={8} />
        </View>

        {/* Viewfinder */}
        <View style={{ height: 190, borderRadius: radii.xl, backgroundColor: semantic.bezel, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <Corner color={skin.accent} style={{ top: 22, left: 44, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 }} />
          <Corner color={skin.accent} style={{ top: 22, right: 44, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 }} />
          <Corner color={skin.accent} style={{ bottom: 22, left: 44, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 }} />
          <Corner color={skin.accent} style={{ bottom: 22, right: 44, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 }} />
          <View style={{ position: 'absolute', height: 3, width: 150, borderRadius: 2, backgroundColor: semantic.good, opacity: 0.9 }} />
          <Icon name="scan" color={skin.muted} size={44} />
        </View>

        <Button onPress={() => scan.mutate()} loading={scan.isPending}>Simulate scan</Button>

        {/* Results */}
        {log.map((r, i) => (
          <ScanResultRow key={i} result={r} />
        ))}

        {/* Manual fallback */}
        <Pressable
          onPress={() => Alert.alert('Manual check-in', 'Look the guest up by name and admit them when a phone’s battery is dead. (Wire to manualCheckIn API.)')}
          style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
            height: 46, borderRadius: radii.md, backgroundColor: skin.surface, borderWidth: 1.5, borderColor: skin.line,
          }}
        >
          <Icon name="plus" size={18} />
          <AppText variant="title" weight="sb">Check in manually</AppText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function Corner({ style, color }: { style: object; color: string }) {
  return <View style={[{ position: 'absolute', width: 24, height: 24, borderColor: color }, style]} />;
}

function ScanResultRow({ result }: { result: DoorScanResult }) {
  const { skin, space, radii, semantic } = useTokens();
  const ok = result.status === 'admitted';
  const dup = result.status === 'duplicate';
  return (
    <View
      style={{
        flexDirection: 'row', alignItems: 'center', gap: space.md,
        backgroundColor: ok ? skin.chip : dup ? semantic.critChip : skin.surfaceAlt,
        borderRadius: radii.lg, padding: space.md,
      }}
    >
      <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? semantic.good : semantic.crit }}>
        <Icon name={ok ? 'check' : 'bang'} color={skin.accentInk} size={ok ? 15 : 16} strokeWidth={2.6} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="body" weight="b">
          {ok ? 'Admitted' : dup ? 'Already inside' : 'Invalid'} · {result.guestName}
        </AppText>
        <AppText variant="label" mono tone={dup ? 'crit' : 'muted'}>
          {ok ? result.selectionLabel ?? '' : dup ? 'Duplicate scan blocked' : 'Not on the list'}
        </AppText>
      </View>
    </View>
  );
}
