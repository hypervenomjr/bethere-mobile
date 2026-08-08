import { useGlobalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Guests() {
  const { id } = useGlobalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Guests" subtitle={`(host)/event/[id]/guests · ${id}`} />;
}
