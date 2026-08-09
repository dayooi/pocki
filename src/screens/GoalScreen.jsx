import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import HandButton from '../components/HandButton.jsx';
import Sticker from '../components/Sticker.jsx';
import Sparkles from '../components/Sparkles.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import {
  CURRENCY_SYMBOL,
  formatAmount,
  formatMoney,
  parseAmount,
} from '../lib/money.js';
import { daysUntil, formatDayKey, todayKey } from '../lib/date.js';
import coinUrl from '../assets/illustration/coin.webp';

/**
 * The app's landing screen: how far along you are, and what today added to it.
 */
export default function GoalScreen() {
  const navigate = useNavigate();
  const { ready, goal, goalSaved, basket, basketTotal, recent, saveGoal } =
    useSaves();
  const [editing, setEditing] = useState(false);

  if (!ready) return <PhoneFrame />;

  if (!goal || editing) {
    return (
      <GoalForm
        goal={goal}
        onCancel={goal ? () => setEditing(false) : null}
        onSubmit={async (next) => {
          await saveGoal(next);
          setEditing(false);
        }}
      />
    );
  }

  const remaining = Math.max(0, goal.targetCents - goalSaved);
  const progress = goal.targetCents > 0 ? goalSaved / goal.targetCents : 0;
  const reached = goalSaved >= goal.targetCents;
  const daysLeft = daysUntil(goal.deadline);
  const perDay = daysLeft > 0 ? Math.ceil(remaining / daysLeft) : remaining;

  return (
    <PhoneFrame>
      <div className="flex flex-1 flex-col overflow-y-auto no-scrollbar px-7">
        <header
          className="text-center"
          style={{ paddingTop: 'calc(var(--inset-top) + 1.75rem)' }}
        >
          <h1 className="font-rounded text-[20px] font-semibold airy text-pencil-soft">
            your goal
          </h1>
        </header>

        <section className="relative pt-6 text-center">
          {reached && (
            <>
              <Sparkles
                className="absolute -left-1 top-4 h-16 w-16"
                rotate={200}
                spread={80}
                count={3}
              />
              <Sparkles
                className="absolute -right-1 top-4 h-16 w-16"
                rotate={-20}
                spread={80}
                count={3}
              />
            </>
          )}

          <p className="font-rounded text-[46px] font-bold leading-none text-pencil">
            {formatMoney(goalSaved)}
          </p>
          <p className="mt-2 font-rounded text-[17px] airy text-pencil-soft">
            of {formatMoney(goal.targetCents)} by {formatDayKey(goal.deadline)}
          </p>

          <ProgressBar progress={progress} />

          <p className="mt-3 font-rounded text-[15px] airy text-pencil-soft">
            {reached ? (
              <span className="font-semibold text-blush-deep">
                you made it — {formatMoney(goalSaved - goal.targetCents)} past
                your goal
              </span>
            ) : daysLeft > 0 ? (
              <>
                {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left ·{' '}
                {formatMoney(perDay)} a day to get there
              </>
            ) : daysLeft === 0 ? (
              <>last day · {formatMoney(remaining)} to go</>
            ) : (
              <>the date has passed · {formatMoney(remaining)} short</>
            )}
          </p>
        </section>

        {/* Today */}
        <button
          type="button"
          onClick={() => navigate(`/receipt/${todayKey()}`)}
          className="wobble-soft mt-8 flex items-center justify-between rounded-[20px] border-2 border-pencil/20 px-5 py-3.5 text-left active:scale-[0.99]"
        >
          <span>
            <span className="block font-rounded text-[15px] airy text-pencil-soft">
              today
            </span>
            <span className="block font-rounded text-[22px] font-semibold airy text-pencil">
              {formatMoney(basketTotal)} not spent
            </span>
          </span>
          <span className="font-rounded text-[15px] airy text-ink">
            {basket.length === 0
              ? 'nothing yet'
              : `${basket.length} ${basket.length === 1 ? 'thing' : 'things'}`}
          </span>
        </button>

        {/* Recent saves */}
        <section className="pb-4 pt-7">
          <h2 className="mb-3 font-rounded text-[16px] font-medium airy text-pencil-soft">
            recent saves
          </h2>

          {recent.length === 0 ? (
            <p className="font-rounded text-[16px] leading-relaxed airy text-pencil-faint">
              nothing yet — tap the camera and start with whatever you walked
              away from today.
            </p>
          ) : (
            <ul className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {recent.slice(0, 8).map((item) => (
                <li key={item.id} className="shrink-0">
                  <div className="wobble-soft flex h-[70px] w-[70px] items-center justify-center rounded-[14px] border-2 border-pencil/20 bg-paper p-1.5">
                    <Sticker
                      blob={item.thumb}
                      alt={item.name || 'a save'}
                      className="max-h-full max-w-full"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex justify-center pb-6 pt-2">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="font-rounded text-[16px] airy text-ink hand-underline"
          >
            edit goal
          </button>
        </div>
      </div>

      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}

function ProgressBar({ progress }) {
  const percent = Math.min(100, Math.round(progress * 100));

  return (
    <div className="mt-6">
      <div className="wobble-soft h-[18px] w-full overflow-hidden rounded-full border-2 border-pencil/25 bg-paper-deep/60">
        <motion.div
          className="h-full rounded-full bg-blush"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </div>
      <p className="mt-1.5 text-right font-rounded text-[14px] font-medium airy text-blush-deep">
        {percent}%
      </p>
    </div>
  );
}

/** Set the target and the date. Also the first-run screen, when no goal exists. */
function GoalForm({ goal, onCancel, onSubmit }) {
  const [amount, setAmount] = useState(
    goal ? formatAmount(goal.targetCents) : ''
  );
  const [deadline, setDeadline] = useState(goal?.deadline ?? '');
  const [saving, setSaving] = useState(false);

  const targetCents = parseAmount(amount);
  const valid = targetCents > 0 && Boolean(deadline);

  async function submit() {
    if (!valid || saving) return;
    setSaving(true);
    await onSubmit({ targetCents, deadline });
  }

  return (
    <PhoneFrame>
      <div className="flex flex-1 flex-col overflow-y-auto no-scrollbar px-8">
        <header
          className="text-center"
          style={{ paddingTop: 'calc(var(--inset-top) + 2rem)' }}
        >
          {!goal && (
            <img
              src={coinUrl}
              alt=""
              draggable="false"
              className="mx-auto mb-5 w-[104px] animate-gentle-bob select-none"
            />
          )}
          <h1 className="font-rounded text-[30px] font-semibold leading-tight airy text-pencil">
            {goal ? 'your goal' : 'what are you saving for?'}
          </h1>
          <p className="mt-2 font-rounded text-[17px] airy text-pencil-soft">
            {goal
              ? 'change your target or the date'
              : 'set a target and a date to hit it by'}
          </p>
        </header>

        <div className="pt-10">
          <label className="block">
            <span className="mb-2 block font-rounded text-[15px] airy text-pencil-soft">
              how much?
            </span>
            <div className="flex items-baseline gap-2 border-b-2 border-pencil/25 pb-1.5 focus-within:border-ink">
              <span className="font-rounded text-[26px] text-pencil-soft">
                {CURRENCY_SYMBOL}
              </span>
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                onBlur={() => {
                  const cents = parseAmount(amount);
                  setAmount(cents ? formatAmount(cents) : '');
                }}
                inputMode="decimal"
                placeholder="500.00"
                autoFocus={!goal}
                className="w-full bg-transparent font-rounded text-[30px] font-semibold airy text-pencil placeholder:text-pencil-faint focus:outline-none"
              />
            </div>
          </label>

          <label className="mt-9 block">
            <span className="mb-2 block font-rounded text-[15px] airy text-pencil-soft">
              by when?
            </span>
            <input
              type="date"
              value={deadline}
              min={todayKey()}
              onChange={(event) => setDeadline(event.target.value)}
              className="w-full border-b-2 border-pencil/25 bg-transparent pb-1.5 font-rounded text-[24px] airy text-pencil focus:border-ink focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-col items-center gap-4 pb-10 pt-12">
          <HandButton size="lg" onClick={submit} disabled={!valid || saving}>
            {goal ? 'save changes' : 'start saving'}
          </HandButton>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="font-rounded text-[16px] airy text-pencil-soft"
            >
              cancel
            </button>
          )}
        </div>
      </div>

      {goal && <BottomNav />}
    </PhoneFrame>
  );
}
