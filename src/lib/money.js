export const CURRENCY = 'SGD';
export const CURRENCY_SYMBOL = 'S$';

const formatter = new Intl.NumberFormat('en-SG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `1840` -> `"S$18.40"`. Amounts are stored as integer cents throughout. */
export function formatMoney(cents) {
  return `${CURRENCY_SYMBOL}${formatter.format((cents ?? 0) / 100)}`;
}

/** `1840` -> `"18.40"`, for when the symbol is already drawn separately. */
export function formatAmount(cents) {
  return formatter.format((cents ?? 0) / 100);
}

/**
 * Parse whatever the user typed into cents. Tolerates the currency symbol,
 * thousands separators and a stray trailing dot from mid-typing.
 */
export function parseAmount(input) {
  if (typeof input === 'number') return Math.round(input * 100);
  const cleaned = String(input ?? '')
    .replace(/[^0-9.]/g, '')
    .replace(/\.(?=.*\.)/g, '');
  if (!cleaned || cleaned === '.') return 0;
  return Math.round(Number.parseFloat(cleaned) * 100) || 0;
}

export function sumCents(items) {
  return items.reduce((total, item) => total + (item.amountCents ?? 0), 0);
}
