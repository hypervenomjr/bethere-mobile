import { create } from 'zustand';
import type { SkinName } from '@/theme/tokens';

export interface ModeState {
  mode: SkinName;
  setMode: (mode: SkinName) => void;
  toggle: () => void;
}

/**
 * useMode — the active app mode ('attendee' | 'host'), drives the active skin
 * via ThemeProvider. Defaults to 'attendee' on every launch (not persisted —
 * see FOUNDATION.md for rationale).
 */
export const useMode = create<ModeState>()((set, get) => ({
  mode: 'attendee',
  setMode: (mode) => set({ mode }),
  toggle: () => set({ mode: get().mode === 'attendee' ? 'host' : 'attendee' }),
}));
