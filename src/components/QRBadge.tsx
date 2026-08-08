import React, { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { useTokens } from '@/theme/ThemeProvider';

export interface QRBadgeProps {
  size?: number;
  /** Varies the module pattern so different tickets look distinct. */
  seed?: number;
}

/**
 * QRBadge — a deterministic faux-QR (25×25 with 3 finder patterns), drawn
 * with react-native-svg. Visual stand-in for the rotating door token; no
 * real encoding. Ink modules on the surface color.
 */
export function QRBadge({ size = 180, seed = 7 }: QRBadgeProps) {
  const { skin } = useTokens();
  const N = 25;
  const cell = size / N;

  const modules = useMemo(() => {
    const on = (x: number, y: number): boolean => {
      const inF = (fx: number, fy: number) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
      const fdr = (fx: number, fy: number) => {
        const dx = x - fx;
        const dy = y - fy;
        return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
      };
      const near = (fx: number, fy: number) =>
        x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7;
      if (inF(0, 0)) return fdr(0, 0);
      if (inF(N - 7, 0)) return fdr(N - 7, 0);
      if (inF(0, N - 7)) return fdr(0, N - 7);
      if (near(0, 0) || near(N - 7, 0) || near(0, N - 7)) return false;
      return (x * 7 + y * 13 + x * y * 3 + seed) % 5 < 2;
    };
    const rects: { x: number; y: number }[] = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (on(x, y)) rects.push({ x, y });
      }
    }
    return rects;
  }, [seed]);

  return (
    <Svg width={size} height={size}>
      <Rect x={0} y={0} width={size} height={size} fill={skin.surface} />
      {modules.map((m, i) => (
        <Rect
          key={i}
          x={m.x * cell}
          y={m.y * cell}
          width={cell}
          height={cell}
          fill={skin.ink}
        />
      ))}
    </Svg>
  );
}
