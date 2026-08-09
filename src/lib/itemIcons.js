/**
 * Drawn stand-ins for when there's no photo to take — you already walked past
 * the thing, or you're logging it later from memory.
 *
 * Each icon carries the category it implies, so picking "cake" fills that in
 * too and the details step is one tap shorter. Paths are plain 24x24 strokes,
 * shared by the picker (rendered as JSX) and the sticker pipeline (rasterised
 * onto a canvas), so the two can never drift apart.
 */
export const ITEM_ICONS = [
  {
    id: 'coffee',
    label: 'coffee',
    category: 'coffee',
    tint: '#C9A88B',
    paths: [
      'M5.8 8.4h10.4v5.6a5.2 5.2 0 0 1-10.4 0z',
      'M16.2 9.6h1.9a2.1 2.1 0 0 1 0 4.2h-1.9',
      'M4.2 19.6h15.4',
      'M9.2 4.1c0 1.1-1.1 1.5-1.1 2.6',
      'M12.9 3.7c0 1.1-1.1 1.5-1.1 2.6',
    ],
  },
  {
    id: 'drink',
    label: 'cold drink',
    category: 'coffee',
    tint: '#A9C6D8',
    paths: [
      'M7.6 8.1h8.8l-1.1 11.1a1.1 1.1 0 0 1-1.1 1H9.8a1.1 1.1 0 0 1-1.1-1z',
      'M6.4 8.1h11.2',
      'M13.6 8 15.3 3.6',
    ],
  },
  {
    id: 'food',
    label: 'food',
    category: 'food',
    tint: '#E0A46F',
    paths: [
      'M4.1 11.2h15.8a7.9 7.9 0 0 1-15.8 0z',
      'M2.9 11.2h18.2',
      'M9.1 7.6c0-1.2 1.1-1.6 1.1-2.9',
      'M13.2 7.6c0-1.2 1.1-1.6 1.1-2.9',
    ],
  },
  {
    id: 'cake',
    label: 'cake',
    category: 'sweets',
    tint: '#EFA4B8',
    paths: [
      'M5.2 13.6h13.6v5.2a1.1 1.1 0 0 1-1.1 1.1H6.3a1.1 1.1 0 0 1-1.1-1.1z',
      // Wavy frosting along the top, so it reads as a cake and not a crate.
      'M5.2 13.6c1.1-1.6 2.3-1.6 3.4 0s2.3 1.6 3.4 0 2.3-1.6 3.4 0 2.3 1.6 3.4 0',
      'M5.4 16.8h13.2',
      'M12 13.1V9.8',
      'M12 9.1a1 1 0 0 0 0-1.9 1 1 0 0 0 0 1.9Z',
    ],
  },
  {
    id: 'clothes',
    label: 'clothes',
    category: 'clothes',
    tint: '#8FA9D6',
    paths: [
      'M8.7 4.1 4.2 6.5l1.8 3.3 2.1-1.1v10.8h7.8V8.7l2.1 1.1 1.8-3.3-4.5-2.4',
      'M8.7 4.1c.9 1.4 2 1.9 3.3 1.9s2.4-.5 3.3-1.9',
    ],
  },
  {
    id: 'bag',
    label: 'bag',
    category: 'clothes',
    tint: '#B79BC9',
    paths: [
      'M5.1 8.6h13.8l-1.2 11H6.3z',
      'M9.1 8.6V6.4a2.9 2.9 0 0 1 5.8 0v2.2',
    ],
  },
  {
    id: 'beauty',
    label: 'beauty',
    category: 'beauty',
    tint: '#D98FB4',
    paths: ['M9.6 12.1h4.8v7.8H9.6z', 'M10.1 12.1V8.6l1.4-3.4h1l1.4 3.4v3.5'],
  },
  {
    id: 'plant',
    label: 'plant',
    category: 'home',
    tint: '#A6B98C',
    paths: [
      'M7.6 13.1h8.8l-1 6.8H8.6z',
      'M12 13.1V8.4',
      'M12 9.6c-3 0-4.1-2-4.1-4.1 3 0 4.1 2 4.1 4.1Z',
      'M12 11c3 0 4.1-2 4.1-4.1-3 0-4.1 2-4.1 4.1Z',
    ],
  },
  {
    id: 'ticket',
    label: 'ticket',
    category: 'fun',
    tint: '#E4C06A',
    paths: [
      'M4.1 8.2h15.8v3.1a1.8 1.8 0 0 0 0 3.5v3.1H4.1v-3.1a1.8 1.8 0 0 0 0-3.5z',
      'M9.6 9.4v1.8',
      'M9.6 13.1v1.8',
      'M9.6 16.7v.9',
    ],
  },
  {
    id: 'book',
    label: 'book',
    category: 'fun',
    tint: '#C98F7A',
    paths: [
      // Open, not a closed slab — a plain rectangle read as nothing at all.
      'M12 7.1c-1.6-1.5-3.7-2.1-6-2.1a1.2 1.2 0 0 0-1.2 1.2v10.9a1.2 1.2 0 0 0 1.2 1.2c2.3 0 4.4.6 6 2.1',
      'M12 7.1c1.6-1.5 3.7-2.1 6-2.1a1.2 1.2 0 0 1 1.2 1.2v10.9a1.2 1.2 0 0 1-1.2 1.2c-2.3 0-4.4.6-6 2.1',
      'M12 7.1v13.3',
    ],
  },
  {
    id: 'gift',
    label: 'gift',
    category: 'other',
    tint: '#E08A8A',
    paths: [
      'M4.8 10.6h14.4v9H4.8z',
      'M3.6 7.1h16.8v3.5H3.6z',
      'M12 7.1v12.5',
      'M12 7.1C9.8 3.4 6.3 4.9 8.1 6.6c.8.4 2.3.5 3.9.5',
      'M12 7.1c2.2-3.7 5.7-2.2 3.9-.5-.8.4-2.3.5-3.9.5',
    ],
  },
  {
    id: 'tag',
    label: 'something else',
    category: 'other',
    tint: '#B0A99C',
    paths: [
      'M11.4 3.9h7.3a1 1 0 0 1 1 1v7.3l-8.4 8.4a1.4 1.4 0 0 1-2 0l-6.3-6.3a1.4 1.4 0 0 1 0-2z',
      'M16.2 8.8a1.2 1.2 0 1 0 0-2.5 1.2 1.2 0 0 0 0 2.5Z',
    ],
  },
];

export function iconById(id) {
  return ITEM_ICONS.find((icon) => icon.id === id) ?? ITEM_ICONS.at(-1);
}
