import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Checkout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Checkout" subtitle={`(attendee)/event/[id]/checkout · ${id}`} />;
}
