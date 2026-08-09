import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import Basket, { pileSlot } from '../components/Basket.jsx';
import ConveyorBelt, { BELT_SURFACE } from '../components/ConveyorBelt.jsx';
import Sticker, { tiltFor } from '../components/Sticker.jsx';
import Sparkles from '../components/Sparkles.jsx';
import HandButton from '../components/HandButton.jsx';
import ItemDetails from '../components/ItemDetails.jsx';
import { BasketIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { formatMoney } from '../lib/money.js';
import bagsUrl from '../assets/illustration/bags.webp';

/** How many stickers stay visible in the pile before it reads as clutter. */
const MAX_VISIBLE = 5;

export default function BasketScreen() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const { ready, basket, basketTotal, today, updateSave, removeSave } =
    useSaves();

  /**
   * The id to animate in, captured once. Reading it straight from the URL on
   * every render would replay the drop each time the basket refreshes, so the
   * param is consumed immediately and cleared from the address bar.
   */
  const [dropId] = useState(() => searchParams.get('drop'));
  const [selectedId, setSelectedId] = useState(dropId);

  // 'sliding' -> basket rides in; 'dropping' -> sticker falls; then 'settled'.
  const [phase, setPhase] = useState(() => {
    if (!dropId || reduceMotion) return 'settled';
    return 'sliding';
  });

  useEffect(() => {
    if (searchParams.has('drop')) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Once loaded, keep an item selected so the details panel always has a subject.
  useEffect(() => {
    if (!ready || basket.length === 0) return;
    const stillThere = basket.some((item) => item.id === selectedId);
    if (!stillThere) setSelectedId(basket.at(-1).id);
  }, [ready, basket, selectedId]);

  const visible = useMemo(() => basket.slice(-MAX_VISIBLE), [basket]);
  const hiddenCount = basket.length - visible.length;
  const selected = basket.find((item) => item.id === selectedId) ?? null;

  const flushRef = useRef(null);

  /** Commit any pending keystrokes before leaving the screen. */
  async function leaveFor(path) {
    await flushRef.current?.();
    navigate(path);
  }

  if (ready && basket.length === 0) {
    return (
      <PhoneFrame>
        <BasketHeader count={0} total={0} />
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-10 text-center">
          <img
            src={bagsUrl}
            alt=""
            draggable="false"
            className="w-[76%] max-w-[250px] select-none"
          />
          <p className="font-rounded text-[19px] leading-relaxed airy text-pencil-soft">
            your basket is empty.
            <br />
            what did you walk away from today?
          </p>
          <HandButton size="lg" onClick={() => navigate('/camera')}>
            add a save
          </HandButton>
        </div>
        <BottomNav basketCount={0} />
      </PhoneFrame>
    );
  }

  return (
    <PhoneFrame>
      <BasketHeader count={basket.length} total={basketTotal} />

      {/*
       * Conveyor scene. The belt is pinned to the bottom and the basket is
       * parked on its surface, so the slide-in reads as the basket travelling
       * along the belt rather than the whole scene sliding.
       */}
      <div className="relative h-[210px] shrink-0 overflow-hidden px-4">
        <div className="absolute inset-x-4 bottom-1">
          <ConveyorBelt />

          <div className="absolute inset-x-0" style={{ bottom: BELT_SURFACE }}>
            <motion.div
              initial={phase === 'sliding' ? { x: '-170%' } : false}
              animate={{ x: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 0.9, 0.28, 1] }}
              onAnimationComplete={() => {
                if (phase === 'sliding') setPhase('dropping');
              }}
              className="mx-auto w-[52%]"
            >
              <Basket className="w-full">
                {visible.map((item, index) => {
                  const slot = pileSlot(index, visible.length);
                  const isDrop = item.id === dropId;
                  const settled = {
                    y: 0,
                    opacity: 1,
                    rotate: tiltFor(item.id),
                  };

                  return (
                    <div
                      key={item.id}
                      className="absolute -translate-x-1/2"
                      style={{
                        left: slot.left,
                        bottom: slot.bottom,
                        width: slot.width,
                        zIndex: slot.zIndex,
                      }}
                    >
                      <motion.button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        aria-label={`Edit ${item.name || 'this save'}`}
                        className="block w-full origin-bottom"
                        initial={
                          isDrop && phase !== 'settled'
                            ? { y: -230, opacity: 0, rotate: -16 }
                            : settled
                        }
                        animate={
                          isDrop && phase === 'sliding'
                            ? { y: -230, opacity: 0, rotate: -16 }
                            : settled
                        }
                        transition={
                          isDrop
                            ? {
                                // A short overshoot, so it lands with weight
                                // instead of gliding to a stop.
                                type: 'spring',
                                stiffness: 380,
                                damping: 18,
                                mass: 0.9,
                              }
                            : { duration: 0.25 }
                        }
                        onAnimationComplete={() => {
                          if (isDrop && phase === 'dropping')
                            setPhase('settled');
                        }}
                      >
                        <Sticker
                          blob={item.thumb}
                          alt={item.name || 'a save'}
                          className={[
                            'h-auto w-full drop-shadow-sm transition-opacity',
                            selectedId === item.id
                              ? 'opacity-100'
                              : 'opacity-90',
                          ].join(' ')}
                        />
                      </motion.button>
                    </div>
                  );
                })}

                <AnimatePresence>
                  {phase === 'settled' && dropId && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="pointer-events-none absolute inset-0"
                    >
                      <Sparkles
                        className="absolute left-1/2 top-0 h-20 w-20 -translate-x-1/2"
                        count={5}
                        spread={150}
                        rotate={-90}
                        radius={20}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Basket>
            </motion.div>
          </div>
        </div>

        {hiddenCount > 0 && (
          <p className="absolute inset-x-0 top-1 text-center font-rounded text-[13px] airy text-pencil-faint">
            +{hiddenCount} more inside
          </p>
        )}
      </div>

      {/* Details for the selected sticker */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-6 pt-3">
        {selected && (
          <ItemDetails
            key={selected.id}
            item={selected}
            onSave={updateSave}
            onDelete={async (id) => {
              await removeSave(id);
              setSelectedId(null);
            }}
            registerFlush={(flush) => {
              flushRef.current = flush;
            }}
          />
        )}
      </div>

      {/*
       * Just "next". Adding another is the raised camera button in the nav
       * directly below — a second button for it would be the same tap twice.
       */}
      <div className="flex shrink-0 justify-center px-6 pb-8 pt-2">
        <HandButton size="lg" onClick={() => leaveFor(`/receipt/${today}`)}>
          next
        </HandButton>
      </div>

      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}

function BasketHeader({ count, total }) {
  return (
    <header
      className="flex shrink-0 items-center justify-between px-6 pb-1"
      style={{ paddingTop: 'calc(var(--inset-top) + 1.5rem)' }}
    >
      <div>
        <h1 className="font-rounded text-[27px] leading-none airy text-pencil">
          your basket
        </h1>
        {count > 0 && (
          <p className="mt-1 font-rounded text-[15px] airy text-pencil-soft">
            {formatMoney(total)} not spent today
          </p>
        )}
      </div>

      <div className="relative text-pencil">
        <BasketIcon size={34} />
        {count > 0 && (
          <span className="absolute -right-2 -top-1.5 flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-blush-deep px-1 font-rounded text-[13px] leading-none text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </div>
    </header>
  );
}
