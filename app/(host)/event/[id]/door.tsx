import React from 'react';
import { useGlobalSearchParams } from 'expo-router';
import { DoorScanner } from '@/components/DoorScanner';

export default function HostDoorScreen() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  return <DoorScanner eventId={id} />;
}
