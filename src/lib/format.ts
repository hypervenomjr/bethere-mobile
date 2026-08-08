import type { EventCategory } from './api/types';
import type { IconName } from '@/components/ui/Icon';

/** Category → glyph in the Icon set. */
export function categoryIcon(category: EventCategory): IconName {
  switch (category) {
    case 'party':
      return 'party';
    case 'turf':
      return 'ball';
    case 'movie':
      return 'film';
    case 'private':
      return 'cards';
    default:
      return 'ticket';
  }
}

/** Category → human label for the hero tag. */
export function categoryLabel(category: EventCategory): string {
  switch (category) {
    case 'party':
      return 'HOUSE PARTY';
    case 'turf':
      return 'TURF BOOKING';
    case 'movie':
      return 'MOVIE OUTING';
    case 'private':
      return 'PRIVATE';
    default:
      return 'EVENT';
  }
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** ISO → "Sat · 9:00 PM" (today → "Tonight · 7:30 PM"). */
export function whenLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  const time = `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const day = sameDay ? 'Tonight' : DAYS[d.getDay()];
  return `${day} · ${time}`;
}
