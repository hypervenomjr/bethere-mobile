import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { StaffingView } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Snackbar, Button, Card, EmptyView, ErrorView, Icon, LoadingView, Pill } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

export default function CrewScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const staffing = useQuery({ queryKey: ['staffing', id], queryFn: () => api.getStaffing(id), enabled: !!id });
  const attendees = useQuery({ queryKey: ['attendees', id], queryFn: () => api.getEventAttendees(id), enabled: !!id });
  const save = (next: StaffingView) => queryClient.setQueryData(['staffing', id], next);
  const mutation = useMutation({ mutationFn: (fn: () => Promise<StaffingView>) => fn(), onSuccess: save, onError: (err: Error) => setError(err.message) });

  if (staffing.isPending || attendees.isPending) return <Frame><LoadingView label="Loading crew..." /></Frame>;
  if (staffing.isError || attendees.isError) return <Frame><ErrorView onRetry={() => { staffing.refetch(); attendees.refetch(); }} /></Frame>;

  const view = staffing.data;
  // Already-granted doormen stay visible (and revocable) even if they wouldn't
  // newly qualify — e.g. an eligibility rule tightened after the grant.
  const eligible = attendees.data.filter(
    (attendee) => (attendee.checkedIn && attendee.paidOrFree) || view.doorGrants.includes(attendee.userId),
  );

  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
    <HostHeader title="Crew" subtitle="Promote a checked-in, paid guest to doorman." />
    <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }}>
      <Card style={{ gap: space.sm }}>
        <AppText variant="micro" tone="muted">ARRIVALS</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}><AppText variant="display" weight="xb">{view.arrived}</AppText><AppText variant="body" tone="muted">of {view.rsvped} have arrived</AppText></View>
      </Card>

      <View style={{ gap: space.xs }}><AppText variant="micro" tone="accent">DOOR ACCESS</AppText><AppText variant="h2">Who can scan guests in?</AppText><AppText variant="body" tone="muted">Only a checked-in guest who has paid (or is on a free tier) can be promoted.</AppText></View>

      <Card style={{ gap: space.sm }}>
        <AppText variant="label" tone="muted">Role</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 44, borderRadius: radii.md, borderWidth: 1, borderColor: skin.line, backgroundColor: skin.surfaceAlt, paddingHorizontal: space.md }}>
          <AppText variant="body" weight="sb">Doorman</AppText>
          <Icon name="chevronDown" color={skin.muted} size={18} />
        </View>
      </Card>

      <Card style={{ gap: space.sm }}>
        <AppText variant="body" weight="sb">You (host) · always allowed</AppText>
        {eligible.length === 0 ? (
          <EmptyView icon="users" title="No one eligible yet" message="A guest must be checked in and paid before they can be promoted." />
        ) : (
          eligible.map((attendee) => {
            const granted = view.doorGrants.includes(attendee.userId);
            return (
              <View key={attendee.userId} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <AppText variant="body" weight="sb">{attendee.name}</AppText>
                  <AppText variant="label" tone="muted">{attendee.phone ?? 'No phone'}</AppText>
                </View>
                {granted ? (
                  <Pill tone="good">DOORMAN</Pill>
                ) : null}
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => mutation.mutate(() => granted ? api.revokeDoor(id, attendee.userId) : api.grantDoor(id, attendee.userId))}
                >
                  {granted ? 'Remove' : 'Grant'}
                </Button>
              </View>
            );
          })
        )}
      </Card>
      <Button variant="secondary" fullWidth onPress={() => router.push(`/(host)/event/${id}/guests`)}>View guests and contact details</Button>
    </ScrollView>
    {error ? <Snackbar tone="crit" message={error} onClose={() => setError(null)} /> : null}
  </SafeAreaView>;
}

function Frame({ children }: { children: React.ReactNode }) { const { skin } = useTokens(); return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>; }
