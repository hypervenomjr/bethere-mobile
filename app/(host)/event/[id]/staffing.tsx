import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { AttendeeRef, StaffingView } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Snackbar, Button, Card, EmptyView, ErrorView, Field, Icon, LoadingView, Pill } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

export default function CrewScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [roleName, setRoleName] = useState('');
  const [target, setTarget] = useState('');
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [compPhone, setCompPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  const staffing = useQuery({ queryKey: ['staffing', id], queryFn: () => api.getStaffing(id), enabled: !!id });
  const attendees = useQuery({ queryKey: ['attendees', id], queryFn: () => api.getEventAttendees(id), enabled: !!id });
  const save = (next: StaffingView) => queryClient.setQueryData(['staffing', id], next);
  const mutation = useMutation({ mutationFn: (fn: () => Promise<StaffingView>) => fn(), onSuccess: save, onError: (err: Error) => setError(err.message) });

  if (staffing.isPending || attendees.isPending) return <Frame><LoadingView label="Loading crew..." /></Frame>;
  if (staffing.isError || attendees.isError) return <Frame><ErrorView onRetry={() => { staffing.refetch(); attendees.refetch(); }} /></Frame>;

  const view = staffing.data;
  const activeMembers = new Set(view.members.map((member) => `${member.userId}:${member.role}`));
  const checkedIn = attendees.data.filter((attendee) => attendee.checkedIn);

  const addRole = () => {
    const count = Number(target);
    if (!roleName.trim() || !Number.isInteger(count) || count < 1) return setError('Enter a role and a whole-number target.');
    setError(null);
    mutation.mutate(() => api.setStaffRole(id, roleName.trim(), count));
    setRoleName(''); setTarget('');
  };

  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
    <HostHeader title="Crew" subtitle="Plan help when you need it. Door access stays separate." />
    <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }}>
      <Card style={{ gap: space.sm }}>
        <AppText variant="micro" tone="muted">ARRIVALS</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}><AppText variant="display" weight="xb">{view.arrived}</AppText><AppText variant="body" tone="muted">of {view.rsvped} have arrived</AppText></View>
      </Card>

      <View style={{ gap: space.xs }}><AppText variant="micro" tone="accent">CREW TARGETS</AppText><AppText variant="h2">Who is helping?</AppText><AppText variant="body" tone="muted">Crew members must be attending this event.</AppText></View>
      {view.roles.length === 0 ? <EmptyView icon="users" title="Working solo?" message="No crew needed. Add a role when you want help." /> : null}
      {view.roles.map((role) => <Card key={role.role} style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><AppText variant="title" weight="sb">{role.role}</AppText><AppText variant="label" tone="muted">{role.assigned} of {role.target} filled</AppText></View><Pill tone={role.short > 0 ? 'warn' : 'good'}>{role.short > 0 ? `${role.short} NEEDED` : 'READY'}</Pill></View>
        {activeRole === role.role ? <View style={{ gap: space.sm }}>
          <AppText variant="label" tone="muted">Choose an attendee</AppText>
          {attendees.data.map((attendee) => <Pressable key={attendee.userId} disabled={activeMembers.has(`${attendee.userId}:${role.role}`)} onPress={() => mutation.mutate(() => api.addStaff(id, attendee.userId, role.role))} style={{ opacity: activeMembers.has(`${attendee.userId}:${role.role}`) ? 0.45 : 1, padding: space.sm, borderRadius: radii.sm, backgroundColor: skin.surfaceAlt }}><AppText variant="body" weight="sb">{attendee.name}</AppText><AppText variant="label" tone="muted">{attendee.phone ?? 'No phone'}{attendee.checkedIn ? ' · arrived' : ''}</AppText></Pressable>)}
          <Field label="Or comp someone by phone" value={compPhone} onChangeText={setCompPhone} placeholder="+91 98765 43210" keyboardType="phone-pad" />
          <View style={{ flexDirection: 'row', gap: space.sm }}><Button variant="secondary" style={{ flex: 1 }} onPress={() => setActiveRole(null)}>Close</Button><Button style={{ flex: 1 }} disabled={!compPhone.trim()} onPress={() => { mutation.mutate(() => api.compCrew(id, compPhone.trim(), role.role)); setCompPhone(''); }}>Comp crew</Button></View>
        </View> : <View style={{ flexDirection: 'row', gap: space.sm }}><Button variant="secondary" style={{ flex: 1 }} onPress={() => setActiveRole(role.role)}>Assign someone</Button><Button variant="ghost" size="sm" onPress={() => mutation.mutate(() => api.removeStaffRole(id, role.role))}>Remove</Button></View>}
      </Card>)}
      <Card style={{ gap: space.sm }}><AppText variant="title" weight="sb">Add a role</AppText><Field label="Role" value={roleName} onChangeText={setRoleName} placeholder="e.g. Bartender" /><Field label="How many people?" value={target} onChangeText={setTarget} placeholder="e.g. 2" keyboardType="number-pad" /><Button fullWidth loading={mutation.isPending} onPress={addRole}>Add role</Button></Card>

      <Card style={{ gap: space.sm }}><AppText variant="micro" tone="accent">DOOR ACCESS</AppText><AppText variant="title" weight="sb">Hand the scanner to...</AppText><AppText variant="body" tone="muted">Only people already checked in can scan guests.</AppText><AppText variant="body" weight="sb">You (host) · always allowed</AppText>{checkedIn.length === 0 ? <AppText variant="body" tone="muted">No attendees have arrived yet.</AppText> : checkedIn.map((attendee) => { const granted = view.doorGrants.includes(attendee.userId); return <View key={attendee.userId} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><View><AppText variant="body" weight="sb">{attendee.name}</AppText><AppText variant="label" tone="muted">{attendee.phone ?? 'No phone'}</AppText></View><Button variant="secondary" size="sm" onPress={() => mutation.mutate(() => granted ? api.revokeDoor(id, attendee.userId) : api.grantDoor(id, attendee.userId))}>{granted ? 'Remove' : 'Grant'}</Button></View>; })}</Card>
      <Button variant="secondary" fullWidth onPress={() => router.push(`/(host)/event/${id}/guests`)}>View guests and contact details</Button>
    </ScrollView>
    {error ? <Snackbar tone="crit" message={error} onClose={() => setError(null)} /> : null}
  </SafeAreaView>;
}

function Frame({ children }: { children: React.ReactNode }) { const { skin } = useTokens(); return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>; }
