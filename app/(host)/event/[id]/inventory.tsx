import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Inventory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Inventory" subtitle={`(host)/event/[id]/inventory · ${id}`} />;
}
