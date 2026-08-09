import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/lib/api/client';
import type { AccountType, User } from '@/lib/api/types';

const SESSION_KEY = 'bethere.session';

export type SessionStatus = 'loading' | 'authed' | 'anon';

interface StoredSession {
  token: string;
  user: User;
}

export interface SessionState {
  token: string | null;
  user: User | null;
  status: SessionStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, phone: string, accountType: AccountType) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  setUser: (user: User) => Promise<void>;
}

async function persist(token: string, user: User) {
  const payload: StoredSession = { token, user };
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(payload));
}

/**
 * useSession — auth state. Call hydrate() once on app boot (done in
 * app/_layout.tsx) to restore a persisted session from expo-secure-store
 * (stored under key 'bethere.session' as JSON { token, user }).
 * status starts 'loading' until hydrate() resolves, then becomes
 * 'authed' | 'anon'. Route guards in app/_layout.tsx key off `status`.
 */
export const useSession = create<SessionState>()((set, get) => ({
  token: null,
  user: null,
  status: 'loading',

  signIn: async (email, password) => {
    const { token, user } = await api.signIn(email, password);
    await persist(token, user);
    set({ token, user, status: 'authed' });
  },

  signUp: async (email, password, name, phone, accountType) => {
    const { token, user } = await api.signUp(email, password, name, phone, accountType);
    await persist(token, user);
    set({ token, user, status: 'authed' });
  },

  signOut: async () => {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    set({ token: null, user: null, status: 'anon' });
  },

  setUser: async (user) => {
    const { token } = get();
    if (token) await persist(token, user);
    set({ user });
  },

  hydrate: async () => {
    try {
      const raw = await SecureStore.getItemAsync(SESSION_KEY);
      if (!raw) {
        set({ status: 'anon' });
        return;
      }
      const { token, user } = JSON.parse(raw) as StoredSession;
      // Reject sessions persisted before accountType existed — an authed
      // session with no accountType matches none of the root layout's
      // Stack.Protected guards and renders a blank screen.
      if (!token || !user || (user.accountType !== 'host' && user.accountType !== 'attendee')) {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        set({ token: null, user: null, status: 'anon' });
        return;
      }
      set({ token, user, status: 'authed' });
    } catch {
      set({ token: null, user: null, status: 'anon' });
    }
  },
}));
