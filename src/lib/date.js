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

export function clockTime(isoString) {
  return new Date(isoString).toLocaleTimeString('en-SG', {
    hour: 'numeric',
    minute: '2-digit',
  });
}
