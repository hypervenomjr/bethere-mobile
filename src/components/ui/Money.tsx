import React from 'react';
import { AppText, type AppTextProps } from './Text';

export interface MoneyProps extends Omit<AppTextProps, 'mono' | 'children'> {
  /** Integer paise. 1 rupee = 100 paise. Never pass a float rupee amount here. */
  paise: number;
}

/**
 * Money — the ONLY way to render a currency amount.
 * <Money paise={50000} /> → "₹500"
 * Divides by 100, formats with toLocaleString('en-IN'), shows decimals
 * only when the amount isn't a whole rupee. Always renders in mono with
 * tabular figures (via AppText mono).
 */
export function Money({ paise, ...rest }: MoneyProps) {
  const rupees = paise / 100;
  const hasFraction = !Number.isInteger(rupees);
  const formatted = rupees.toLocaleString('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });

  return (
    <AppText mono {...rest}>
      {`₹${formatted}`}
    </AppText>
  );
}
