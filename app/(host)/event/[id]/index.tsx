import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function EventPlanning() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Plan" subtitle={`(host)/event/[id]/index (planning) · ${id}`} />;
}
