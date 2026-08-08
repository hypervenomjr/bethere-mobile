import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function TicketDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PlaceholderScreen title="Ticket" subtitle={`(attendee)/tickets/[id] · ${id}`} />;
}
