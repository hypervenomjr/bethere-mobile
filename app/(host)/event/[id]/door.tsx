import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Door() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Door" subtitle={`(host)/event/[id]/door · ${id}`} />;
}
