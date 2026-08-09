/**
 * Categories are deliberately few. A long list makes the details step feel
 * like a form, and the point of that screen is to be over in three taps.
 */
export const CATEGORIES = [
  { id: 'coffee', label: 'coffee', tint: '#C9A88B' },
  { id: 'food', label: 'food', tint: '#E0A46F' },
  { id: 'sweets', label: 'sweets', tint: '#EFA4B8' },
  { id: 'clothes', label: 'clothes', tint: '#8FA9D6' },
  { id: 'beauty', label: 'beauty', tint: '#D98FB4' },
  { id: 'home', label: 'home', tint: '#A6B98C' },
  { id: 'fun', label: 'fun', tint: '#E4C06A' },
  { id: 'other', label: 'other', tint: '#B0A99C' },
];

export const DEFAULT_CATEGORY = 'other';

export function categoryById(id) {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES.at(-1);
}

/**
 * How close the user came to buying it. Wording matters more than the number
 * here — this is the line people will actually read back on the receipt.
 */
export const TEMPTATION_LEVELS = [
  { value: 1, label: 'barely tempted' },
  { value: 2, label: 'a little' },
  { value: 3, label: 'pretty tempted' },
  { value: 4, label: 'very tempted' },
  { value: 5, label: 'nearly bought it' },
];

export const DEFAULT_TEMPTATION = 3;

export function temptationLabel(value) {
  return (
    TEMPTATION_LEVELS.find((level) => level.value === value)?.label ?? 'a little'
  );
}
