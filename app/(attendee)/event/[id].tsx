import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Event" subtitle={`(attendee)/event/[id] · ${id}`} />;
}
