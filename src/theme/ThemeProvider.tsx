import React, { createContext, useContext, useMemo } from 'react';
import { useSession } from '@/store/session';
import { useColorScheme } from '@/store/colorScheme';
import { skins, radii, space, fonts, semantic, type Skin } from './tokens';

export interface Tokens {
  skin: Skin;
  radii: typeof radii;
  space: typeof space;
  fonts: typeof fonts;
  semantic: typeof semantic;
}

const TokensContext = createContext<Tokens | null>(null);

/**
 * ThemeProvider — wraps the app; supplies the active skin (derived from the
 * signed-in user's fixed accountType — attendee is used pre-login — plus
 * the persisted light/dark scheme) to useSkin()/useTokens(). Must sit
 * inside the app root, above any component that renders UI primitives.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const accountType = useSession((s) => s.user?.accountType ?? 'attendee');
  const scheme = useColorScheme((s) => s.scheme);

  const value = useMemo<Tokens>(
    () => ({
      skin: skins[accountType][scheme],
      radii,
      space,
      fonts,
      semantic,
    }),
    [accountType, scheme]
  );

  return <TokensContext.Provider value={value}>{children}</TokensContext.Provider>;
}

function useTokensContext(): Tokens {
  const ctx = useContext(TokensContext);
  if (!ctx) {
    throw new Error('useTokens/useSkin must be used within a ThemeProvider');
  }
  return ctx;
}

/** useSkin — returns the current skin's color object (canvas, ink, accent, ...). */
export function useSkin(): Skin {
  return useTokensContext().skin;
}

/** useTokens — returns { skin, radii, space, fonts, semantic }. */
export function useTokens(): Tokens {
  return useTokensContext();
}
