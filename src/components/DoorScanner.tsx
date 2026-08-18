import React, { useState } from 'react';
import { View, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { api } from '@/lib/api/client';
import type { DoorScanResult } from '@/lib/api/client';
import type { EventGuest } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Bar, Button, Icon, Divider, Field, Pill, LoadingView, ErrorView, EmptyView } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

export function DoorScanner({ eventId }: { eventId: string }) {
  const { skin, space, radii, semantic } = useTokens();
  const [log, setLog] = useState<DoorScanResult[]>([]);
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [query, setQuery] = useState('');
  const queryClient = useQueryClient();

  const scan = useMutation({
    mutationFn: (payload: string) => api.scanDoor(eventId, payload),
    onSuccess: (r) => { setLog((prev) => [r, ...prev].slice(0, 6)); setScanned(false); },
    onError: () => setScanned(false),
  });

  const guestsQ = useQuery({ queryKey: ['guests', eventId], queryFn: () => api.getGuests(eventId), enabled: showManual });
  const manualMutation = useMutation({
    mutationFn: (attendanceId: string) => api.manualCheckIn(eventId, attendanceId),
    onSuccess: (r, attendanceId) => {
      setLog((prev) => [r, ...prev].slice(0, 6));
      queryClient.setQueryData<EventGuest[] | undefined>(['guests', eventId], (old) =>
        old?.map((g) => (g.attendanceId === attendanceId ? { ...g, checkedInAt: r.scannedAt } : g)),
      );
    },
  });

  const admitted = 142 + log.filter((r) => r.status === 'admitted').length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title="Check in" subtitle="Scan a guest's QR code when they arrive" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: skin.line, padding: space.md, gap: space.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="micro" tone="muted">PEOPLE INSIDE</AppText>
            <AppText variant="body" weight="b" mono>{admitted} / 260</AppText>
          </View>
          <Bar ratio={admitted / 260} tone="good" height={8} />
        </View>

        <View style={{ height: 250, borderRadius: radii.xl, backgroundColor: semantic.bezel, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          {permission?.granted ? <CameraView style={{ width: '100%', height: '100%' }} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={scanned ? undefined : ({ data }) => { setScanned(true); scan.mutate(data); }} /> : null}
          <Corner color={skin.accent} style={{ top: 22, left: 44, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 }} />
          <Corner color={skin.accent} style={{ top: 22, right: 44, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 }} />
          <Corner color={skin.accent} style={{ bottom: 22, left: 44, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 }} />
          <Corner color={skin.accent} style={{ bottom: 22, right: 44, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 }} />
          <View style={{ position: 'absolute', height: 3, width: 150, borderRadius: 2, backgroundColor: semantic.good, opacity: 0.9 }} />
          {!permission?.granted ? <Icon name="scan" color={skin.muted} size={44} /> : null}
        </View>

        {!permission?.granted ? <Button onPress={() => void requestPermission()}>Allow camera</Button> : <AppText variant="body" tone="muted">Hold a guest QR inside the frame.</AppText>}

        {log.map((r, i) => (
          <ScanResultRow key={i} result={r} />
        ))}

        <Pressable
          onPress={() => setShowManual((s) => !s)}
          style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
            height: 46, borderRadius: radii.md, backgroundColor: skin.surface, borderWidth: 1.5, borderColor: skin.line,
          }}
        >
          <Icon name="plus" size={18} />
          <AppText variant="title" weight="sb">Find a guest manually</AppText>
        </Pressable>

        {showManual && (
          <View style={{ gap: space.sm }}>
            <Field label="Search guests" value={query} onChangeText={setQuery} placeholder="Name or phone" />
            {guestsQ.isPending ? (
              <LoadingView label="Loading guests..." />
            ) : guestsQ.isError ? (
              <ErrorView onRetry={guestsQ.refetch} />
            ) : (
              (() => {
                const q = query.trim().toLowerCase();
                const filtered = guestsQ.data
                  .filter((g) => g.status === 'going')
                  .filter((g) => !q || g.name.toLowerCase().includes(q) || g.phone.includes(q));
                return filtered.length === 0 ? (
                  <EmptyView icon="search" title="No matches" message="Try a different name or number." />
                ) : (
                  filtered.map((g) => (
                    <ManualGuestRow
                      key={g.attendanceId}
                      guest={g}
                      loading={manualMutation.isPending && manualMutation.variables === g.attendanceId}
                      onPress={() => manualMutation.mutate(g.attendanceId)}
                    />
                  ))
                );
              })()
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ManualGuestRow({ guest, loading, onPress }: { guest: EventGuest; loading: boolean; onPress: () => void }) {
  const { skin, space, radii } = useTokens();
  const already = !!guest.checkedInAt;
  return (
    <Pressable
      disabled={already || loading}
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        opacity: already ? 0.5 : 1, padding: space.sm, borderRadius: radii.sm, backgroundColor: skin.surfaceAlt,
      }}
    >
      <View>
        <AppText variant="body" weight="sb">{guest.name}</AppText>
        <AppText variant="label" tone="muted">{guest.phone || 'No phone'} · {guest.selectionLabel}</AppText>
      </View>
      {already ? <Pill tone="good">INSIDE</Pill> : loading ? <ActivityIndicator color={skin.accent} /> : <Icon name="arrowRight" size={16} />}
    </Pressable>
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
          {ok ? 'Welcome in' : dup ? 'Already inside' : 'Could not check in'} · {result.guestName}
        </AppText>
        <AppText variant="label" mono tone={dup ? 'crit' : 'muted'}>
          {ok ? result.selectionLabel ?? '' : dup ? 'This QR was already used' : 'This QR is not valid for this event'}
        </AppText>
      </View>
    </View>
  );
}
