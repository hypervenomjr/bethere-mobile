import { create } from 'zustand';
import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { ColorScheme } from '@/theme/tokens';

const STORAGE_KEY = 'bethere.colorScheme';

export interface ColorSchemeState {
  scheme: ColorScheme;
  hydrated: boolean;
  setScheme: (scheme: ColorScheme) => Promise<void>;
  toggle: () => Promise<void>;
  hydrate: () => Promise<void>;
}

/**
 * useColorScheme — persisted light/dark preference, independent of
 * accountType (which skin) — see ThemeProvider for how the two combine.
 * Defaults to the device's OS-level scheme on first launch.
 */
export const useColorScheme = create<ColorSchemeState>()((set, get) => ({
  scheme: 'light',
  hydrated: false,

  setScheme: async (scheme) => {
    set({ scheme });
    await SecureStore.setItemAsync(STORAGE_KEY, scheme);
  },

  toggle: async () => {
    const next: ColorScheme = get().scheme === 'light' ? 'dark' : 'light';
    await get().setScheme(next);
  },

  hydrate: async () => {
    const stored = await SecureStore.getItemAsync(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      set({ scheme: stored, hydrated: true });
      return;
    }
    const deviceScheme = Appearance.getColorScheme();
    set({ scheme: deviceScheme === 'dark' ? 'dark' : 'light', hydrated: true });
  },
}));
