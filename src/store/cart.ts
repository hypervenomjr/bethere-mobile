import { create } from 'zustand';
import type { EventDetail } from '@/lib/api/types';

export interface CartState {
  eventId: string | null;
  tierId: string | null;
  addonIds: string[];
  setTier: (tierId: string | null) => void;
  toggleAddon: (addonId: string) => void;
  clear: () => void;
  reset: (eventId: string) => void;
}

/**
 * useCart — the in-progress RSVP/checkout selection for a single event.
 * Call reset(eventId) when entering an event's checkout flow, setTier /
 * toggleAddon as the user picks, clear() to wipe everything (e.g. after
 * a successful checkout or navigating away).
 */
export const useCart = create<CartState>()((set, get) => ({
  eventId: null,
  tierId: null,
  addonIds: [],

  setTier: (tierId) => set({ tierId }),

  toggleAddon: (addonId) => {
    const { addonIds } = get();
    set({
      addonIds: addonIds.includes(addonId)
        ? addonIds.filter((id) => id !== addonId)
        : [...addonIds, addonId],
    });
  },

  clear: () => set({ eventId: null, tierId: null, addonIds: [] }),

  reset: (eventId) => set({ eventId, tierId: null, addonIds: [] }),
}));

/**
 * selectTotalPaise(event) — sums the selected tier's price plus each
 * selected addon's price (paise) against a given EventDetail. Addons that
 * are already included in the chosen tier (tier.includedAddonIds) are not
 * double-charged. Call with the current useCart() state, e.g.:
 *   const cart = useCart();
 *   const total = selectTotalPaise(event)(cart);
 */
export function selectTotalPaise(event: EventDetail | undefined) {
  return (cart: Pick<CartState, 'tierId' | 'addonIds'>): number => {
    if (!event) return 0;
    const tier = event.tiers.find((t) => t.id === cart.tierId);
    const tierPaise = tier?.pricePaise ?? 0;
    const includedAddonIds = new Set(tier?.includedAddonIds ?? []);
    const addonPaise = cart.addonIds
      .filter((id) => !includedAddonIds.has(id))
      .reduce((sum, id) => {
        const addon = event.addons.find((a) => a.id === id);
        return sum + (addon?.pricePaise ?? 0);
      }, 0);
    return tierPaise + addonPaise;
  };
}
