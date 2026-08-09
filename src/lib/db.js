import { openDB } from 'idb';

const DB_NAME = 'pocki';
const DB_VERSION = 2;
const SAVES = 'saves';
const MEDIA = 'media';
const META = 'meta';

/**
 * A "save" is one thing the user chose not to buy. Items are written the
 * moment their sticker lands in the basket, so nothing is lost if the user
 * walks away mid-flow — the basket is simply "today's saves", which also
 * makes a calendar day and the checkout receipt the very same view.
 *
 * Sticker images live in their own store, keyed by save id. The calendar and
 * goal progress have to sweep every record, and IndexedDB materialises whole
 * rows: with images inline, totalling a year of saves would mean decoding
 * hundreds of megabytes of PNG to add up some integers. Keeping `saves` to
 * plain metadata makes those sweeps cheap, and the screens that actually show
 * a sticker pull its blob for the handful of rows on screen.
 */
let dbPromise;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      // Guarded per version rather than rebuilt, so existing saves survive.
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const store = db.createObjectStore(SAVES, { keyPath: 'id' });
          store.createIndex('day', 'day');
          store.createIndex('createdAt', 'createdAt');
        }
        if (oldVersion < 2) {
          db.createObjectStore(MEDIA);
          db.createObjectStore(META);
        }
      },
    });
  }
  return dbPromise;
}

export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

/** Split a save into the metadata row and its images. */
function partition(save) {
  const { sticker, thumb, ...meta } = save;
  return { meta, media: { sticker, thumb } };
}

/**
 * Load images for a bounded list of rows. Rows written before images moved
 * into their own store still carry them inline, so those are left as-is.
 */
async function attachMedia(rows) {
  if (rows.length === 0) return rows;
  const db = await getDB();
  const tx = db.transaction(MEDIA);
  const store = tx.objectStore(MEDIA);

  const withMedia = await Promise.all(
    rows.map(async (row) => {
      if (row.sticker) return row;
      const media = await store.get(row.id);
      return media ? { ...row, ...media } : row;
    })
  );

  await tx.done;
  return withMedia;
}

export async function putSave(save) {
  const db = await getDB();
  const { meta, media } = partition(save);

  const tx = db.transaction([SAVES, MEDIA], 'readwrite');
  tx.objectStore(SAVES).put(meta);
  if (media.sticker || media.thumb) {
    tx.objectStore(MEDIA).put(media, save.id);
  }
  await tx.done;

  return save;
}

export async function getSave(id) {
  const db = await getDB();
  const row = await db.get(SAVES, id);
  if (!row) return undefined;
  const [withMedia] = await attachMedia([row]);
  return withMedia;
}

export async function deleteSave(id) {
  const db = await getDB();
  const tx = db.transaction([SAVES, MEDIA], 'readwrite');
  tx.objectStore(SAVES).delete(id);
  tx.objectStore(MEDIA).delete(id);
  await tx.done;
}

/** All saves for one local day, oldest first — the order they entered the basket. */
export async function getSavesForDay(day) {
  const db = await getDB();
  const rows = await db.getAllFromIndex(SAVES, 'day', day);
  rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return attachMedia(rows);
}

/** Most recent saves across all days, newest first. */
export async function getRecentSaves(limit = 12) {
  const db = await getDB();
  const rows = await db.getAllFromIndex(SAVES, 'createdAt');
  return attachMedia(rows.reverse().slice(0, limit));
}

/** Metadata only — no images. Use this for anything that sweeps every row. */
export async function getAllSaveMeta() {
  const db = await getDB();
  return db.getAll(SAVES);
}

/**
 * The savings goal: a target, a date to hit it by, and the day counting
 * started. `startDay` is what keeps progress honest — saves logged before the
 * goal existed shouldn't count towards it.
 */
export async function getGoal() {
  const db = await getDB();
  return (await db.get(META, 'goal')) ?? null;
}

export async function putGoal(goal) {
  const db = await getDB();
  await db.put(META, goal, 'goal');
  return goal;
}

export async function clearGoal() {
  const db = await getDB();
  await db.delete(META, 'goal');
}

/** Day key -> total cents, for the calendar grid. */
export async function getDailyTotals() {
  const rows = await getAllSaveMeta();
  const totals = new Map();
  for (const row of rows) {
    totals.set(row.day, (totals.get(row.day) ?? 0) + (row.amountCents ?? 0));
  }
  return totals;
}

/** Total saved on or after `startDay`, in cents. */
export async function getTotalSince(startDay) {
  const rows = await getAllSaveMeta();
  return rows.reduce(
    (sum, row) => (!startDay || row.day >= startDay ? sum + (row.amountCents ?? 0) : sum),
    0
  );
}
