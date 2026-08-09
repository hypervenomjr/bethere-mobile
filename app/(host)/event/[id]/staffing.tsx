import React, { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { StaffingRole, StaffingView, StaffMember } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Bar, Banner, Button, Field, Pill, Icon, Divider, LoadingView, ErrorView } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

export default function StaffingScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();
  const router = useRouter();
  const qc = useQueryClient();

  const eventQ = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });
  const staffQ = useQuery({ queryKey: ['staffing', id], queryFn: () => api.getStaffing(id), enabled: !!id });

  const [showAddForm, setShowAddForm] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);

  const addStaff = useMutation({
    mutationFn: () => api.addStaff(id, email.trim(), role!),
    onSuccess: (sv: StaffingView) => {
      qc.setQueryData(['staffing', id], sv);
      setEmail('');
      setAddError(null);
      setShowAddForm(false);
    },
    onError: (err: Error) => setAddError(err.message),
  });

  const removeStaff = useMutation({
    mutationFn: (member: StaffMember) => api.removeStaff(id, member.userId, member.role),
    onSuccess: (sv: StaffingView) => qc.setQueryData(['staffing', id], sv),
  });

  if (staffQ.isPending) return <Framed><LoadingView label="Loading staffing…" /></Framed>;
  if (staffQ.isError) return <Framed><ErrorView onRetry={staffQ.refetch} /></Framed>;

  const s = staffQ.data;
  const uncovered = s.roles.filter((r) => r.shortfall > 0).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title="Your team" subtitle={`${eventQ.data?.title ?? ''} · see what your event needs`} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <AppText variant="micro" tone="muted">PEOPLE COMING</AppText>
            <AppText variant="display" weight="xb">{s.committedGuests}</AppText>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <AppText variant="micro" tone="muted">NEEDS ATTENTION</AppText>
            <AppText variant="display" weight="xb" mono tone={uncovered > 0 ? 'warn' : 'good'}>{uncovered}</AppText>
          </View>
        </View>

        <AppText variant="micro" tone="muted">WHAT YOUR EVENT NEEDS</AppText>
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, gap: space.md }}>
          {s.roles.map((r, i) => (
            <React.Fragment key={r.role}>
              {i > 0 && <Divider />}
              <RoleRow role={r} />
            </React.Fragment>
          ))}
        </View>

        <Button variant="secondary" fullWidth onPress={() => router.push(`/(host)/event/${id}/guests`)}>
          View guests and contact details
        </Button>

        {s.members.length > 0 && (
          <>
            <AppText variant="micro" tone="muted">YOUR TEAM</AppText>
            <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, gap: space.md }}>
              {s.members.map((m, i) => (
                <React.Fragment key={`${m.userId}-${m.role}`}>
                  {i > 0 && <Divider />}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <AppText variant="title" weight="sb">{m.name}</AppText>
                      <AppText variant="label" tone="muted" style={{ textTransform: 'capitalize' }}>{m.role}</AppText>
                    </View>
                    <Pressable onPress={() => removeStaff.mutate(m)} hitSlop={8} disabled={removeStaff.isPending}>
                      <Icon name="minus" color={skin.muted} size={18} />
                    </Pressable>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </>
        )}

        {showAddForm ? (
          <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1.5, borderColor: skin.accent, padding: space.lg, gap: space.sm }}>
            {addError ? <Banner tone="crit" message={addError} /> : null}
            <Field
              label="Email address"
              value={email}
              onChangeText={setEmail}
              placeholder="server0@staff.app"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <AppText variant="label" tone="muted">They will help as</AppText>
            <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
              {s.roles.map((r) => (
                <Pressable
                  key={r.role}
                  onPress={() => setRole(r.role)}
                  style={{
                    paddingHorizontal: space.md,
                    paddingVertical: space.sm,
                    borderRadius: radii.pill,
                    backgroundColor: role === r.role ? skin.accent : skin.chip,
                  }}
                >
                  <AppText variant="label" weight="sb" tone={role === r.role ? 'inverse' : 'ink'} style={{ textTransform: 'capitalize' }}>
                    {r.role}
                  </AppText>
                </Pressable>
              ))}
            </View>
            <Button
              loading={addStaff.isPending}
              disabled={!email.trim() || !role}
              onPress={() => {
                setAddError(null);
                addStaff.mutate();
              }}
              style={{ marginTop: space.sm }}
            >
              Add to team
            </Button>
            <Button variant="ghost" size="sm" onPress={() => setShowAddForm(false)}>Cancel</Button>
          </View>
        ) : (
          <Pressable
            onPress={() => setShowAddForm(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: space.sm,
              height: 46,
              borderRadius: radii.md,
              backgroundColor: skin.surface,
              borderWidth: 1.5,
              borderColor: skin.accent,
              borderStyle: 'dashed',
            }}
          >
            <Icon name="plus" color={skin.accent} size={18} />
            <AppText variant="title" weight="b" tone="accent">Add someone</AppText>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function RoleRow({ role }: { role: StaffingRole }) {
  const short = role.shortfall > 0;
  const ratio = role.required > 0 ? role.assigned / role.required : 1;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="title" weight="sb" style={{ textTransform: 'capitalize' }}>{role.role}</AppText>
        <AppText variant="title" weight="b" mono>{role.assigned}/{role.required}</AppText>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="label" tone="muted">1 person for every {role.oneStaffPerGuests} guests</AppText>
        <Pill tone={short ? 'warn' : 'good'}>{short ? `NEED ${role.shortfall}` : 'READY'}</Pill>
      </View>
      <Bar ratio={ratio} tone={short ? 'warn' : 'good'} height={6} />
    </View>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin } = useTokens();
  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>;
}
