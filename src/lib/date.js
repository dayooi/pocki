/**
 * Day keys are `YYYY-MM-DD` in the device's own timezone. Using the local
 * calendar day (not UTC) matters here: a late-night save should belong to the
 * day the user experienced, not to tomorrow in London.
 */
export function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayKey() {
  return dayKey(new Date());
}

export function parseDayKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isToday(key) {
  return key === todayKey();
}

/** "Tue, 9 Aug" — or "today" / "yesterday" when that reads more naturally. */
export function friendlyDay(key) {
  if (isToday(key)) return 'today';

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === dayKey(yesterday)) return 'yesterday';

  return parseDayKey(key).toLocaleDateString('en-SG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "31 Dec 2026" */
export function formatDayKey(key) {
  return parseDayKey(key).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Whole days from today to `key`. Negative once the date has passed. */
export function daysUntil(key) {
  const start = parseDayKey(todayKey());
  const end = parseDayKey(key);
  return Math.round((end - start) / 86_400_000);
}

/** Grid of day keys for a month, padded to whole weeks starting Sunday. */
export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const leading = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < leading; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(dayKey(new Date(year, month, day)));
  }
  // Pad the tail so the grid is whole weeks and the border stays rectangular.
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

export function monthName(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-SG', { month: 'long' });
}

export function clockTime(isoString) {
  return new Date(isoString).toLocaleTimeString('en-SG', {
    hour: 'numeric',
    minute: '2-digit',
  });
}
