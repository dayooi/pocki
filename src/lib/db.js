import { openDB } from 'idb';

const DB_NAME = 'pocki';
const DB_VERSION = 1;
const SAVES = 'saves';

/**
 * A "save" is one thing the user chose not to buy. Items are written the
 * moment their sticker lands in the basket, so nothing is lost if the user
 * walks away mid-flow — the basket is simply "today's saves", which also
 * makes a calendar day and the checkout receipt the very same view.
 */
let dbPromise;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(SAVES, { keyPath: 'id' });
        store.createIndex('day', 'day');
        store.createIndex('createdAt', 'createdAt');
      },
    });
  }
  return dbPromise;
}

export function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function putSave(save) {
  const db = await getDB();
  await db.put(SAVES, save);
  return save;
}

export async function getSave(id) {
  const db = await getDB();
  return db.get(SAVES, id);
}

export async function deleteSave(id) {
  const db = await getDB();
  await db.delete(SAVES, id);
}

/** All saves for one local day, oldest first — the order they entered the basket. */
export async function getSavesForDay(day) {
  const db = await getDB();
  const rows = await db.getAllFromIndex(SAVES, 'day', day);
  return rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Most recent saves across all days, newest first. */
export async function getRecentSaves(limit = 12) {
  const db = await getDB();
  const rows = await db.getAllFromIndex(SAVES, 'createdAt');
  return rows.reverse().slice(0, limit);
}

export async function getAllSaves() {
  const db = await getDB();
  return db.getAll(SAVES);
}

/** Day key -> total cents, for the calendar grid in the next pass. */
export async function getDailyTotals() {
  const rows = await getAllSaves();
  const totals = new Map();
  for (const row of rows) {
    totals.set(row.day, (totals.get(row.day) ?? 0) + (row.amountCents ?? 0));
  }
  return totals;
}
