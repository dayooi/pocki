import registerUrl from '../assets/illustration/register.webp';
import Sparkles from './Sparkles.jsx';

/**
 * The till. The display is painted blank, so the day's total is live text
 * positioned over it — measured off the artwork rather than guessed.
 */
const SCREEN = { left: '24.5%', top: '4.6%', width: '51.3%', height: '41.7%' };

/** Keeps the total inside the display as the digits pile up. */
function amountFontSize(amount) {
  const length = String(amount).length;
  if (length <= 7) return '34px';
  if (length <= 9) return '28px';
  return '23px';
}

export default function CashRegister({ amount, celebrate = true }) {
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
