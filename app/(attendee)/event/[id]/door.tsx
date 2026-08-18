import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { DoorScanner } from '@/components/DoorScanner';

export default function AttendeeDoorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DoorScanner eventId={id} />;
}
