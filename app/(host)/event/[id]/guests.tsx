import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Guests() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Guests" subtitle={`(host)/event/[id]/guests · ${id}`} />;
}
