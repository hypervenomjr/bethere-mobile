import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function Staffing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Staffing" subtitle={`(host)/event/[id]/staffing · ${id}`} />;
}
