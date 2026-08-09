import React from 'react';
import QRCode from 'react-native-qrcode-svg';
import { useTokens } from '@/theme/ThemeProvider';

export function QRBadge({ size = 180, value }: { size?: number; value: string }) {
  const { skin } = useTokens();
  return <QRCode value={value} size={size} color={skin.ink} backgroundColor={skin.surface} />;
}
