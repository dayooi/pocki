import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  clearGoal,
  deleteSave,
  getDailyTotals,
  getGoal,
  getRecentSaves,
  getSave,
  getSavesForDay,
  getTotalSince,
  newId,
  putGoal,
  putSave,
} from '../lib/db.js';
import { todayKey } from '../lib/date.js';
import { DEFAULT_CATEGORY, DEFAULT_TEMPTATION } from '../lib/categories.js';
import { sumCents } from '../lib/money.js';

const SavesContext = createContext(null);

export function SavesProvider({ children }) {
  const [today, setToday] = useState(todayKey());
  const [basket, setBasket] = useState([]);
  const [recent, setRecent] = useState([]);
  const [goal, setGoalState] = useState(null);
  const [goalSaved, setGoalSaved] = useState(0);
  const [dailyTotals, setDailyTotals] = useState(() => new Map());
  const [ready, setReady] = useState(false);

  /**
   * The in-flight capture: a sticker made but not yet dropped in the basket.
   * Held in a ref because it carries Blobs between two screens and must
   * survive re-renders without ever being serialised into router state.
   */
  const pendingRef = useRef(null);

  const refresh = useCallback(async (day = todayKey()) => {
    const currentGoal = await getGoal();
    const [dayItems, recentItems, totals, saved] = await Promise.all([
      getSavesForDay(day),
      getRecentSaves(12),
      getDailyTotals(),
      getTotalSince(currentGoal?.startDay),
    ]);

    setToday(day);
    setBasket(dayItems);
    setRecent(recentItems);
    setDailyTotals(totals);
    setGoalState(currentGoal);
    setGoalSaved(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /**
   * Roll the basket over when the local day changes while the app is open —
   * on a phone this thing sits backgrounded for days at a time.
   */
  useEffect(() => {
    function checkDay() {
      const current = todayKey();
      if (current !== today) refresh(current);
    }
    const timer = setInterval(checkDay, 60_000);
    document.addEventListener('visibilitychange', checkDay);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', checkDay);
    };
  }, [today, refresh]);

  const setPending = useCallback((pending) => {
    pendingRef.current = pending;
  }, []);

  const takePending = useCallback(() => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    return pending;
  }, []);

  const peekPending = useCallback(() => pendingRef.current, []);

  /** Commit a finished sticker to the basket. Returns the stored save. */
  const addSave = useCallback(
    async ({ sticker, thumb, cutout, category }) => {
      const now = new Date();
      const save = {
        id: newId(),
        createdAt: now.toISOString(),
        day: todayKey(now),
        name: '',
        amountCents: 0,
        // A drawn icon already implies its category; a photo doesn't.
        category: category ?? DEFAULT_CATEGORY,
        note: '',
        temptation: DEFAULT_TEMPTATION,
        cutout,
        sticker,
        thumb,
      };
      await putSave(save);
      await refresh();
      return save;
    },
    [refresh]
  );

  /**
   * Reads the row back from IndexedDB rather than from `basket`, so this
   * callback's identity never changes. Callers debounce keystrokes against
   * it, and an identity that churned on every refresh would restart those
   * timers forever.
   */
  const updateSave = useCallback(
    async (id, patch) => {
      const existing = await getSave(id);
      if (!existing) return null;

      const updated = { ...existing, ...patch };
      await putSave(updated);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const removeSave = useCallback(
    async (id) => {
      await deleteSave(id);
      await refresh();
    },
    [refresh]
  );

  /**
   * Set or update the goal. `startDay` is stamped once when the goal is first
   * created and preserved on later edits, so raising your target doesn't
   * wipe out the progress you already made towards it.
   */
  const saveGoal = useCallback(
    async ({ targetCents, deadline }) => {
      const existing = await getGoal();
      await putGoal({
        targetCents,
        deadline,
        startDay: existing?.startDay ?? todayKey(),
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      });
      await refresh();
    },
    [refresh]
  );

  const removeGoal = useCallback(async () => {
    await clearGoal();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      ready,
      today,
      basket,
      recent,
      basketTotal: sumCents(basket),
      goal,
      goalSaved,
      dailyTotals,
      refresh,
      addSave,
      updateSave,
      removeSave,
      saveGoal,
      removeGoal,
      setPending,
      takePending,
      peekPending,
    }),
    [
      ready,
      today,
      basket,
      recent,
      goal,
      goalSaved,
      dailyTotals,
      refresh,
      addSave,
      updateSave,
      removeSave,
      saveGoal,
      removeGoal,
      setPending,
      takePending,
      peekPending,
    ]
  );

  return <SavesContext.Provider value={value}>{children}</SavesContext.Provider>;
}

export function useSaves() {
  const context = useContext(SavesContext);
  if (!context) {
    throw new Error('useSaves must be used inside a SavesProvider');
  }
  return context;
}
