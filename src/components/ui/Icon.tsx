import React from 'react';
import type { ColorValue } from 'react-native';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';
import { useSkin } from '@/theme/ThemeProvider';

export type IconName =
  | 'plan'
  | 'box'
  | 'users'
  | 'scan'
  | 'search'
  | 'ticket'
  | 'user'
  | 'chevronLeft'
  | 'chevronDown'
  | 'arrowRight'
  | 'check'
  | 'plus'
  | 'minus'
  | 'party'
  | 'ball'
  | 'film'
  | 'cards'
  | 'arrowUp'
  | 'bang'
  | 'close';

type Elem =
  | { type: 'path'; d: string }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'rect'; x: number; y: number; width: number; height: number; rx?: number }
  | { type: 'line'; x1: number; y1: number; x2: number; y2: number };

// All icons share a 24x24 viewBox, stroke-based (fill="none"), traced from
// the same glyph language as docs/design/mobile/host-*.svg.
const ICONS: Record<IconName, Elem[]> = {
  plan: [{ type: 'path', d: 'M3 20 H21 M7 20 V12 M12 20 V4 M17 20 V9' }],
  box: [
    { type: 'path', d: 'M3 8 L12 3 L21 8 V16 L12 21 L3 16 Z' },
    { type: 'path', d: 'M3 8 L12 13 L21 8 M12 13 V21' },
  ],
  users: [
    { type: 'circle', cx: 9, cy: 8, r: 3.3 },
    {
      type: 'path',
      d: 'M3.5 20 a5.5 5.5 0 0 1 11 0 M16 6.6 a3 3 0 0 1 0 5.8 M18.6 20 a5.5 5.5 0 0 0 -3 -4.9',
    },
  ],
  scan: [
    {
      type: 'path',
      d: 'M4 8 V5.5 A1.5 1.5 0 0 1 5.5 4 H8 M16 4 h2.5 A1.5 1.5 0 0 1 20 5.5 V8 M20 16 v2.5 a1.5 1.5 0 0 1 -1.5 1.5 H16 M8 20 H5.5 A1.5 1.5 0 0 1 4 18.5 V16 M3.5 12 h17',
    },
  ],
  search: [
    { type: 'circle', cx: 10, cy: 10, r: 6 },
    { type: 'line', x1: 14.5, y1: 14.5, x2: 20, y2: 20 },
  ],
  ticket: [
    {
      type: 'path',
      d: 'M3 8 a2 2 0 0 1 2 -2 h14 a2 2 0 0 1 2 2 v2 a2 2 0 1 0 0 4 v2 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 v-2 a2 2 0 1 0 0 -4 z M9 6 v2.5 M9 11 v2.5 M9 16 v2',
    },
  ],
  user: [
    { type: 'circle', cx: 12, cy: 8, r: 3.5 },
    { type: 'path', d: 'M5 20 a7 7 0 0 1 14 0' },
  ],
  chevronLeft: [{ type: 'path', d: 'M15 5 l-7 7 7 7' }],
  chevronDown: [{ type: 'path', d: 'M5 9 l7 7 7 -7' }],
  arrowRight: [{ type: 'path', d: 'M4 12 h16 M13 5 l7 7 -7 7' }],
  check: [{ type: 'path', d: 'M4 13 l5 5 L20 6' }],
  plus: [{ type: 'path', d: 'M12 4 v16 M4 12 h16' }],
  minus: [{ type: 'path', d: 'M4 12 h16' }],
  party: [
    { type: 'path', d: 'M4 20 L9 5 L20 11 Z' },
    { type: 'circle', cx: 17, cy: 4, r: 1 },
    { type: 'circle', cx: 21, cy: 9, r: 1 },
    { type: 'circle', cx: 14, cy: 3, r: 1 },
  ],
  ball: [
    { type: 'circle', cx: 12, cy: 12, r: 9 },
    { type: 'path', d: 'M3 12 h18 M12 3 c3 4 3 14 0 18 M12 3 c-3 4 -3 14 0 18' },
  ],
  film: [
    {
      type: 'path',
      d: 'M3 8 h18 v11 a1 1 0 0 1 -1 1 H4 a1 1 0 0 1 -1 -1 Z M4 8 l2 -4 h3 l-2 4 M10 8 l2 -4 h3 l-2 4 M16 8 l2 -4 h3 l-2 4',
    },
  ],
  cards: [
    { type: 'rect', x: 3, y: 6, width: 12, height: 15, rx: 2 },
    { type: 'rect', x: 9, y: 3, width: 12, height: 15, rx: 2 },
  ],
  arrowUp: [{ type: 'path', d: 'M12 20 V4 M6 10 l6 -6 6 6' }],
  bang: [{ type: 'path', d: 'M12 5 v9 M12 16.8 v0.01' }],
  close: [{ type: 'path', d: 'M6 6 L18 18 M18 6 L6 18' }],
};

export interface IconProps {
  name: IconName;
  /** Stroke color. Defaults to the active skin's `ink`. */
  color?: ColorValue;
  size?: number;
  strokeWidth?: number;
}

/**
 * Icon — thin wrapper over react-native-svg. <Icon name="box" size={20} />
 * Fixed 24x24 viewBox library covering nav/card icons used across the app.
 * `color` defaults to skin.ink; pass a token color explicitly for tone
 * (e.g. skin.accent, semantic.crit).
 */
export function Icon({ name, color, size = 24, strokeWidth = 2 }: IconProps) {
  const skin = useSkin();
  const stroke = color ?? skin.ink;
  const elements = ICONS[name];

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {elements.map((el, i) => {
        const common = {
          stroke,
          strokeWidth,
          strokeLinecap: 'round' as const,
          strokeLinejoin: 'round' as const,
          fill: 'none' as const,
        };
        switch (el.type) {
          case 'path':
            return <Path key={i} {...common} d={el.d} />;
          case 'circle':
            return <Circle key={i} {...common} cx={el.cx} cy={el.cy} r={el.r} />;
          case 'rect':
            return <Rect key={i} {...common} x={el.x} y={el.y} width={el.width} height={el.height} rx={el.rx} />;
          case 'line':
            return <Line key={i} {...common} x1={el.x1} y1={el.y1} x2={el.x2} y2={el.y2} />;
        }
      })}
    </Svg>
  );
}
