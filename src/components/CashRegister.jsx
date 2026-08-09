import { motion } from 'framer-motion';
import registerUrl from '../assets/illustration/register-open.webp';
import coinUrl from '../assets/illustration/coin.webp';
import banknoteUrl from '../assets/illustration/banknote.webp';
import Sparkles from './Sparkles.jsx';

/**
 * The till.
 *
 * Two things are live over the artwork, both positioned from measurements
 * taken off the image rather than guessed: the day's total on the blank
 * display, and money filling the open drawer as the total climbs.
 */
const SCREEN = { left: '24.4%', top: '4.8%', width: '51.3%', height: '41.0%' };
const TRAY = { left: '23.5%', top: '70.2%', width: '51%', height: '13%' };

/**
 * What each compartment is worth. Coins fill the near ones first and notes
 * arrive later, so the drawer reads as filling up with bigger money as the
 * day adds up. Four thresholds, four compartments in the artwork.
 */
const COMPARTMENTS = [
  { at: 200, kind: 'coins' },
  { at: 600, kind: 'coins' },
  { at: 1200, kind: 'note' },
  { at: 2000, kind: 'note' },
];

/** Keeps the total inside the display as the digits pile up. */
function amountFontSize(amount) {
  const length = String(amount).length;
  if (length <= 7) return '34px';
  if (length <= 9) return '28px';
  return '23px';
}

export default function CashRegister({
  amount,
  totalCents = 0,
  celebrate = true,
}) {
  return (
    <div className="relative mx-auto w-full max-w-[290px]">
      {celebrate && (
        <>
          <Sparkles
            className="absolute -left-4 top-4 h-14 w-14"
            rotate={200}
            spread={70}
            count={3}
          />
          <Sparkles
            className="absolute -right-4 top-4 h-14 w-14"
            rotate={-20}
            spread={70}
            count={3}
          />
        </>
      )}

      <img
        src={registerUrl}
        alt=""
        draggable="false"
        className="w-full select-none"
      />

      {/* Money in the drawer */}
      <div className="pointer-events-none absolute" style={TRAY}>
        <div className="flex h-full w-full">
          {COMPARTMENTS.map((compartment, index) => (
            <div
              key={compartment.at}
              className="relative flex flex-1 items-end justify-center"
            >
              {totalCents >= compartment.at && (
                <Money kind={compartment.kind} index={index} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* The total on the display */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={SCREEN}
      >
        <span
          className="font-rounded font-bold leading-none text-[#4A4436]"
          style={{ fontSize: amountFontSize(amount) }}
        >
          {amount}
        </span>
      </div>
    </div>
  );
}

/**
 * One compartment's worth. Dropped in with a stagger so the drawer fills
 * left to right rather than everything appearing at once.
 */
function Money({ kind, index }) {
  // Rotation goes through the animation, not `style` — motion owns `transform`
  // on these elements and a static one would be overwritten.
  const tilt = index % 2 ? 2.5 : -2;
  const common = {
    initial: { y: -14, opacity: 0, rotate: tilt },
    animate: { y: 0, opacity: 1, rotate: tilt },
    transition: {
      delay: 0.35 + index * 0.12,
      type: 'spring',
      stiffness: 420,
      damping: 24,
    },
  };

  if (kind === 'note') {
    return (
      <motion.img
        {...common}
        src={banknoteUrl}
        alt=""
        draggable="false"
        className="w-[86%] select-none pb-[12%]"
      />
    );
  }

  // A small heap rather than a single disc — one coin in a compartment reads
  // as a stray, three reads as change.
  return (
    <motion.div
      {...common}
      className="relative flex w-[86%] justify-center pb-[10%]"
    >
      {[-0.3, 0, 0.3].map((offset, i) => (
        <img
          key={i}
          src={coinUrl}
          alt=""
          draggable="false"
          className="w-[52%] select-none"
          style={{
            marginLeft: i === 0 ? 0 : '-30%',
            transform: `translateY(${Math.abs(offset) * 9}%)`,
          }}
        />
      ))}
    </motion.div>
  );
}
