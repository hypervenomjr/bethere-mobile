import React from 'react';
import { View, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGlobalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { StaffingRole } from '@/lib/api/types';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Bar, Pill, Icon, Divider, LoadingView, ErrorView } from '@/components/ui';
import { HostHeader } from '@/components/HostHeader';

export default function StaffingScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { skin, space, radii } = useTokens();

  const eventQ = useQuery({ queryKey: ['event', id], queryFn: () => api.getEvent(id), enabled: !!id });
  const staffQ = useQuery({ queryKey: ['staffing', id], queryFn: () => api.getStaffing(id), enabled: !!id });

  if (staffQ.isPending) return <Framed><LoadingView label="Loading staffing…" /></Framed>;
  if (staffQ.isError) return <Framed><ErrorView onRetry={staffQ.refetch} /></Framed>;

  const s = staffQ.data;
  const uncovered = s.roles.filter((r) => r.shortfall > 0).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>
      <HostHeader title="Staffing" subtitle={`${eventQ.data?.title ?? ''} · steps up per 20 guests`} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.md }} showsVerticalScrollIndicator={false}>
        {/* Summary */}
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, flexDirection: 'row', justifyContent: 'space-between' }}>
          <View>
            <AppText variant="micro" tone="muted">GUESTS GOING</AppText>
            <AppText variant="display" weight="xb">{s.committedGuests}</AppText>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <AppText variant="micro" tone="muted">ROLES UNCOVERED</AppText>
            <AppText variant="display" weight="xb" mono tone={uncovered > 0 ? 'warn' : 'good'}>{uncovered}</AppText>
          </View>
        </View>

        {/* Roles */}
        <AppText variant="micro" tone="muted">ROLES</AppText>
        <View style={{ backgroundColor: skin.surface, borderRadius: radii.xl, borderWidth: 1, borderColor: skin.line, padding: space.lg, gap: space.md }}>
          {s.roles.map((r, i) => (
            <React.Fragment key={r.role}>
              {i > 0 && <Divider />}
              <RoleRow role={r} />
            </React.Fragment>
          ))}
        </View>

        {/* Add staff */}
        <Pressable
          onPress={() => Alert.alert('Add staff', 'Promote any account to a staff role. (Wire to addStaff API.)')}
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
          <AppText variant="title" weight="b" tone="accent">Add staff</AppText>
        </Pressable>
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
        <AppText variant="label" tone="muted">1 staffer per {role.oneStaffPerGuests} guests</AppText>
        <Pill tone={short ? 'warn' : 'good'}>{short ? `${role.shortfall} SHORT` : 'COVERED'}</Pill>
      </View>
      <Bar ratio={ratio} tone={short ? 'warn' : 'good'} height={6} />
    </View>
  );
}

function Framed({ children }: { children: React.ReactNode }) {
  const { skin } = useTokens();
  return <SafeAreaView style={{ flex: 1, backgroundColor: skin.canvas }} edges={['top']}>{children}</SafeAreaView>;
}
