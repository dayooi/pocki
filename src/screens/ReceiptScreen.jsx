import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import CashRegister from '../components/CashRegister.jsx';
import Sticker from '../components/Sticker.jsx';
import { BackIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { getSavesForDay } from '../lib/db.js';
import { formatMoney, sumCents } from '../lib/money.js';
import { friendlyDay, isToday } from '../lib/date.js';
import { categoryById, temptationLabel } from '../lib/categories.js';
import coffeeUrl from '../assets/illustration/coffee.webp';

/**
 * The cashier page. It is both the end of the capture flow and the day view a
 * calendar cell opens, which is why it loads its own day rather than reading
 * today's basket from context.
 */
export default function ReceiptScreen() {
  const { day } = useParams();
  const navigate = useNavigate();
  const { basket } = useSaves();

  const [items, setItems] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getSavesForDay(day).then((rows) => {
      if (!cancelled) setItems(rows);
    });
    return () => {
      cancelled = true;
    };
    // `basket` is a dependency so edits made on the basket screen show up here
    // the moment this day is the current one.
  }, [day, basket]);

  const total = sumCents(items ?? []);
  const heading = isToday(day)
    ? 'today’s total'
    : `${friendlyDay(day)}’s total`;

  return (
    <PhoneFrame>
      <header
        className="flex shrink-0 items-center px-4"
        style={{ paddingTop: 'calc(var(--inset-top) + 1.25rem)' }}
      >
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="w-9 p-1.5 text-pencil-soft active:scale-90"
        >
          <BackIcon size={22} />
        </button>
        <h1 className="flex-1 text-center font-rounded text-[25px] airy text-pencil">
          {heading}
        </h1>
        {/* Balances the back button so the title sits truly centred. */}
        <span className="w-9" aria-hidden="true" />
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pt-3"
        >
          <CashRegister
            amount={formatMoney(total)}
            totalCents={total}
            celebrate={total > 0}
          />
        </motion.div>

        {items?.length === 0 ? (
          <div className="mt-6 flex flex-col items-center gap-4 text-center">
            <img
              src={coffeeUrl}
              alt=""
              draggable="false"
              className="w-[46%] max-w-[170px] select-none opacity-80"
            />
            <p className="font-rounded text-[17px] leading-relaxed airy text-pencil-faint">
              nothing logged on this day.
            </p>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-pencil/12 border-t-2 border-dashed border-pencil/20 pb-6">
            {(items ?? []).map((item, index) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + index * 0.06, duration: 0.3 }}
                className="flex items-center gap-3 py-2.5"
              >
                <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center">
                  <Sticker
                    blob={item.thumb}
                    alt=""
                    className="max-h-full max-w-full"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-rounded text-[19px] airy text-pencil">
                    {item.name || 'untitled'}
                  </p>
                  <p className="truncate font-rounded text-[14px] airy text-pencil-faint">
                    {categoryById(item.category).label}
                    {' · '}
                    {temptationLabel(item.temptation)}
                    {item.note ? ` · ${item.note}` : ''}
                  </p>
                </div>

                <p className="shrink-0 font-rounded text-[19px] airy text-pencil">
                  {formatMoney(item.amountCents)}
                </p>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      <BottomNav basketCount={isToday(day) ? basket.length : 0} />
    </PhoneFrame>
  );
}
