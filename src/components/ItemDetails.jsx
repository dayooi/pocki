import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CATEGORIES,
  TEMPTATION_LEVELS,
  temptationLabel,
} from '../lib/categories.js';
import { CURRENCY_SYMBOL, formatAmount, parseAmount } from '../lib/money.js';
import { TrashIcon } from './Icons.jsx';

const SAVE_DEBOUNCE_MS = 500;

/**
 * The edit step between dropping a sticker in the basket and checking out.
 *
 * Keystrokes land in local state and are flushed to storage on a debounce, so
 * typing never fights the re-render that follows a write. `registerFlush`
 * hands the parent a way to force that write before it navigates away.
 */
export default function ItemDetails({ item, onSave, onDelete, registerFlush }) {
  const [name, setName] = useState(item.name ?? '');
  const [priceText, setPriceText] = useState(
    item.amountCents ? formatAmount(item.amountCents) : ''
  );
  const [category, setCategory] = useState(item.category);
  const [temptation, setTemptation] = useState(item.temptation);
  const [note, setNote] = useState(item.note ?? '');
  const [noteOpen, setNoteOpen] = useState(Boolean(item.note));

  const timerRef = useRef(null);
  const activeChipRef = useRef(null);

  // The chip strip scrolls; keep the current category in view when an item is
  // selected, otherwise a save tagged "home" looks like it has no category.
  useEffect(() => {
    activeChipRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [category]);

  // Mirrors the current draft so the flush callback can stay identity-stable.
  const draftRef = useRef(null);
  draftRef.current = {
    name: name.trim(),
    amountCents: parseAmount(priceText),
    category,
    temptation,
    note: note.trim(),
  };

  const itemId = item.id;

  const flush = useCallback(async () => {
    clearTimeout(timerRef.current);
    await onSave(itemId, draftRef.current);
  }, [itemId, onSave]);

  useEffect(() => {
    registerFlush?.(flush);
    return () => registerFlush?.(null);
  }, [registerFlush, flush]);

  // Debounced autosave. Skips the first run so merely selecting an item
  // doesn't write it straight back unchanged.
  const firstRunRef = useRef(true);
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return undefined;
    }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSave(itemId, draftRef.current);
    }, SAVE_DEBOUNCE_MS);

    return () => clearTimeout(timerRef.current);
  }, [name, priceText, category, temptation, note, itemId, onSave]);

  // Write out anything still pending if the app is backgrounded or closed.
  useEffect(() => {
    function handleHide() {
      if (document.visibilityState === 'hidden') flush();
    }
    document.addEventListener('visibilitychange', handleHide);
    return () => document.removeEventListener('visibilitychange', handleHide);
  }, [flush]);

  return (
    <div className="pb-2">
      {/* Name + price */}
      <div className="flex items-end gap-3">
        <label className="flex-1">
          <span className="sr-only">What was it?</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={flush}
            placeholder="what was it?"
            enterKeyHint="done"
            className="w-full border-b-2 border-pencil/25 bg-transparent pb-1 font-rounded text-[22px] airy text-pencil placeholder:text-pencil-faint focus:border-ink focus:outline-none"
          />
        </label>

        <label className="w-[122px]">
          <span className="sr-only">How much would it have cost?</span>
          <div className="flex items-baseline gap-1 border-b-2 border-pencil/25 pb-1 focus-within:border-ink">
            <span className="font-rounded text-[20px] text-pencil-soft">
              {CURRENCY_SYMBOL}
            </span>
            <input
              value={priceText}
              onChange={(event) => setPriceText(event.target.value)}
              onBlur={() => {
                const cents = parseAmount(priceText);
                setPriceText(cents ? formatAmount(cents) : '');
                flush();
              }}
              inputMode="decimal"
              placeholder="0.00"
              enterKeyHint="done"
              className="w-full bg-transparent text-right font-rounded text-[22px] airy text-pencil placeholder:text-pencil-faint focus:outline-none"
            />
          </div>
        </label>
      </div>

      {/* Category */}
      <div className="mt-5">
        <p className="mb-2 font-rounded text-[15px] airy text-pencil-soft">what kind?</p>
        <ul className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((option) => {
            const active = option.id === category;
            return (
              <li key={option.id} className="shrink-0">
                <button
                  ref={active ? activeChipRef : null}
                  type="button"
                  onClick={() => setCategory(option.id)}
                  aria-pressed={active}
                  className={[
                    'relative isolate px-3.5 py-1 font-rounded text-[16px] airy transition-colors',
                    active ? 'text-pencil' : 'text-pencil-soft',
                  ].join(' ')}
                >
                  <span
                    aria-hidden="true"
                    className="wobble absolute inset-0 -z-10 rounded-[16px] border-2"
                    style={{
                      borderColor: active ? option.tint : 'rgba(43,42,40,0.2)',
                      backgroundColor: active ? `${option.tint}44` : 'transparent',
                    }}
                  />
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Temptation */}
      <div className="mt-5">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="font-rounded text-[15px] airy text-pencil-soft">
            how tempted were you?
          </p>
          <p className="font-rounded text-[15px] airy text-blush-deep">
            {temptationLabel(temptation)}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {TEMPTATION_LEVELS.map((level) => {
            const filled = level.value <= temptation;
            return (
              <button
                key={level.value}
                type="button"
                onClick={() => setTemptation(level.value)}
                aria-label={level.label}
                aria-pressed={filled}
                className="p-1 active:scale-90"
              >
                <span
                  className={[
                    'block h-[19px] w-[19px] rounded-full border-2 transition-colors',
                    filled
                      ? 'border-blush-deep bg-blush'
                      : 'border-pencil/25 bg-transparent',
                  ].join(' ')}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Note */}
      <div className="mt-5">
        {noteOpen ? (
          <label className="block">
            <span className="sr-only">Note</span>
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onBlur={flush}
              autoFocus
              placeholder="what happened?"
              className="w-full border-b-2 border-dashed border-pencil/25 bg-transparent pb-1 font-rounded text-[17px] airy text-pencil placeholder:text-pencil-faint focus:border-ink focus:outline-none"
            />
          </label>
        ) : (
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="font-rounded text-[16px] airy text-ink hand-underline"
          >
            add a note
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDelete(item.id)}
        className="mt-6 flex items-center gap-1.5 font-rounded text-[15px] airy text-pencil-faint active:text-blush-deep"
      >
        <TrashIcon size={17} />
        remove from basket
      </button>
    </div>
  );
}
