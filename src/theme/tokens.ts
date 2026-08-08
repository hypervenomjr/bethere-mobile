/**
 * Design tokens — the ONLY place hex colors may be hardcoded.
 * Two skins: 'attendee' (warm ember) and 'host' (data green/blue), each
 * with a light and dark variant.
 */

export type AccountType = 'attendee' | 'host';
export type SkinName = AccountType;
export type ColorScheme = 'light' | 'dark';

export interface SkinColors {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  accentInk: string;
  chip: string;
  bar: string;
  barGhost: string;
}

export interface Skin extends SkinColors {
  name: SkinName;
}

export const semantic = {
  good: '#0FA968',
  warn: '#F59E0B',
  crit: '#E5484D',
  critChip: '#FDECEC',
  warnChip: '#FCEFD6',
  bezel: '#0D0B0A',
} as const;

export const skins: Record<AccountType, Record<ColorScheme, Skin>> = {
  attendee: {
    light: {
      name: 'attendee',
      canvas: '#FFFBF8',
      surface: '#FFFFFF',
      surfaceAlt: '#FFF6F1',
      ink: '#211A16',
      muted: '#8A7C72',
      line: '#F0E7DF',
      accent: '#FB4E28',
      accentInk: '#FFFFFF',
      chip: '#FFF0EA',
      bar: '#FB4E28',
      barGhost: '#EFE4DB',
    },
    dark: {
      name: 'attendee',
      canvas: '#1A1512',
      surface: '#241D19',
      surfaceAlt: '#2C231E',
      ink: '#F5EFEA',
      muted: '#A8988C',
      line: '#3A2F28',
      accent: '#FF6B45',
      accentInk: '#1A1512',
      chip: '#3A2318',
      bar: '#FF6B45',
      barGhost: '#4A3B32',
    },
  },
  host: {
    light: {
      name: 'host',
      canvas: '#F3F5F8',
      surface: '#FFFFFF',
      surfaceAlt: '#EEF2F7',
      ink: '#131A22',
      muted: '#6B7A88',
      line: '#E4E9EF',
      accent: '#0FA968',
      accentInk: '#FFFFFF',
      chip: '#EAF6F0',
      bar: '#2D6CDF',
      barGhost: '#C7D0DB',
    },
    dark: {
      name: 'host',
      canvas: '#12161C',
      surface: '#1B2129',
      surfaceAlt: '#212933',
      ink: '#EDF1F5',
      muted: '#8C99A8',
      line: '#2E3944',
      accent: '#1ECB82',
      accentInk: '#0D1A14',
      chip: '#16332A',
      bar: '#4C8CF0',
      barGhost: '#3A4652',
    },
  },
};

export const radii = {
  sm: 12,
  md: 15,
  lg: 18,
  xl: 20,
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const fonts = {
  sans: {
    r: 'PlusJakartaSans_400Regular',
    m: 'PlusJakartaSans_500Medium',
    sb: 'PlusJakartaSans_600SemiBold',
    b: 'PlusJakartaSans_700Bold',
    xb: 'PlusJakartaSans_800ExtraBold',
  },
  mono: {
    r: 'JetBrainsMono_400Regular',
    m: 'JetBrainsMono_500Medium',
    b: 'JetBrainsMono_700Bold',
  },
} as const;

export type Radii = typeof radii;
export type Space = typeof space;
export type Fonts = typeof fonts;
export type Semantic = typeof semantic;
