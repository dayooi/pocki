import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { BackIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { formatMoney } from '../lib/money.js';
import { monthGrid, monthName, parseDayKey, todayKey } from '../lib/date.js';
import bouquetUrl from '../assets/illustration/bouquet.webp';

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/**
 * The month view. Each cell carries what that day cost you nothing, and
 * tapping one opens the same receipt the checkout flow ends on.
 */
export default function CalendarScreen() {
  const navigate = useNavigate();
  const { basket, dailyTotals } = useSaves();

  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const cells = useMemo(
    () => monthGrid(cursor.year, cursor.month),
    [cursor.year, cursor.month]
  );

  const monthTotal = useMemo(
    () =>
      cells.reduce(
        (sum, key) => sum + (key ? (dailyTotals.get(key) ?? 0) : 0),
        0
      ),
    [cells, dailyTotals]
  );

  const today = todayKey();
  const rows = cells.length / 7;

  function shift(delta) {
    setCursor((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <PhoneFrame>
      <div className="flex flex-1 flex-col overflow-y-auto no-scrollbar px-5">
        {/* Month, with bouquets either side as in the original illustration */}
        <header
          className="flex items-center justify-center gap-1"
          style={{ paddingTop: 'calc(var(--inset-top) + 1.25rem)' }}
        >
          <button
            type="button"
            onClick={() => shift(-1)}
            aria-label="Previous month"
            className="p-1.5 text-pencil-soft active:scale-90"
          >
            <BackIcon size={20} />
          </button>

          <img
            src={bouquetUrl}
            alt=""
            draggable="false"
            className="h-11 w-auto select-none"
          />

          <h1 className="min-w-[132px] text-center font-rounded text-[29px] font-semibold lowercase leading-none text-ink">
            {monthName(cursor.year, cursor.month)}
          </h1>

          <img
            src={bouquetUrl}
            alt=""
            draggable="false"
            className="h-11 w-auto -scale-x-100 select-none"
          />

          <button
            type="button"
            onClick={() => shift(1)}
            aria-label="Next month"
            className="rotate-180 p-1.5 text-pencil-soft active:scale-90"
          >
            <BackIcon size={20} />
          </button>
        </header>

        <p className="mt-1.5 text-center font-rounded text-[15px] airy text-pencil-soft">
          {monthTotal > 0
            ? `${formatMoney(monthTotal)} not spent`
            : 'nothing logged this month'}
        </p>

        {/* Weekday strip */}
        <ul className="mt-5 grid grid-cols-7">
          {WEEKDAYS.map((day, index) => (
            <li
              key={day}
              className={[
                'text-center font-rounded text-[13px] font-medium airy',
                index === 0 ? 'text-blush-deep' : 'text-pencil-soft',
              ].join(' ')}
            >
              {day}
            </li>
          ))}
        </ul>

        {/* The grid, inside its hand-drawn blue border */}
        <div className="wobble mt-2 overflow-hidden rounded-[18px] border-[3px] border-ink">
          <div className="grid grid-cols-7">
            {cells.map((key, index) => {
              const lastColumn = index % 7 === 6;
              const lastRow = Math.floor(index / 7) === rows - 1;
              const total = key ? dailyTotals.get(key) : undefined;
              const isSunday = index % 7 === 0;

              return (
                <DayCell
                  key={key ?? `pad-${index}`}
                  dayKey={key}
                  total={total}
                  isSunday={isSunday}
                  isToday={key === today}
                  lastColumn={lastColumn}
                  lastRow={lastRow}
                  onOpen={() => key && navigate(`/receipt/${key}`)}
                />
              );
            })}
          </div>
        </div>

        <p className="px-2 pb-6 pt-4 text-center font-rounded text-[14px] airy text-pencil-faint">
          tap a day to see what you didn’t buy
        </p>
      </div>

      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}

function DayCell({
  dayKey,
  total,
  isSunday,
  isToday,
  lastColumn,
  lastRow,
  onOpen,
}) {
  const gridlines = [
    lastColumn ? '' : 'border-r',
    lastRow ? '' : 'border-b',
  ].join(' ');

  // Padding cells keep the gridlines running to the border but hold nothing.
  if (!dayKey) {
    return <div className={`h-[58px] border-[#B5A99A]/45 ${gridlines}`} />;
  }

  const date = parseDayKey(dayKey).getDate();
  const hasSaves = Boolean(total);

  return (
    <button
      type="button"
      onClick={onOpen}
      className={[
        'relative flex h-[58px] flex-col items-start px-1.5 pt-1 text-left',
        'border-[#B5A99A]/45 transition-colors active:bg-blush-wash/60',
        // A wash rather than an underline: the day's amount already occupies
        // the bottom of the cell.
        isToday ? 'bg-ink/[0.07]' : '',
        gridlines,
      ].join(' ')}
    >
      <span
        className={[
          'font-rounded text-[14px] leading-none',
          isToday
            ? 'font-bold text-ink'
            : isSunday
              ? 'font-medium text-blush-deep'
              : 'text-pencil',
        ].join(' ')}
      >
        {date}
      </span>

      {hasSaves && (
        <span className="mt-auto w-full pb-1.5 text-center font-rounded text-[11px] font-semibold leading-none text-blush-deep">
          {formatMoney(total).replace('S$', '')}
        </span>
      )}
    </button>
  );
}
