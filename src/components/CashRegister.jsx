import Sparkles from './Sparkles.jsx';

/** Keeps the total inside the display panel as the digits pile up. */
function amountFontSize(amount) {
  const length = String(amount).length;
  if (length <= 7) return '30px';
  if (length <= 9) return '25px';
  return '21px';
}

/**
 * The till from the illustration, with the day's total glowing on its sage
 * display. `amount` arrives pre-formatted so the register stays presentational.
 */
export default function CashRegister({ amount, celebrate = true }) {
  return (
    <div className="relative mx-auto w-[210px]">
      {celebrate && (
        <>
          <Sparkles
            className="absolute -left-8 top-2 h-14 w-14"
            rotate={200}
            spread={70}
            count={3}
          />
          <Sparkles
            className="absolute -right-8 top-2 h-14 w-14"
            rotate={-20}
            spread={70}
            count={3}
          />
        </>
      )}

      <svg viewBox="0 0 210 160" className="w-full" aria-hidden="true">
        {/* Screen housing */}
        <rect
          x="26"
          y="8"
          width="158"
          height="86"
          rx="10"
          fill="#C9C6BE"
          stroke="#5F5B54"
          strokeWidth="3"
        />
        {/* Display */}
        <rect
          x="40"
          y="22"
          width="130"
          height="52"
          rx="5"
          fill="#D7DCA8"
          stroke="#5F5B54"
          strokeWidth="2.4"
        />
        {/* Neck */}
        <path
          d="M88,94 h34 v14 h-34 z"
          fill="#A9A69E"
          stroke="#5F5B54"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Base */}
        <rect
          x="12"
          y="106"
          width="186"
          height="34"
          rx="8"
          fill="#C9C6BE"
          stroke="#5F5B54"
          strokeWidth="3"
        />
        <rect
          x="24"
          y="118"
          width="162"
          height="10"
          rx="4"
          fill="#A9A69E"
          stroke="#5F5B54"
          strokeWidth="2"
        />
      </svg>

      {/*
       * The total is live text rather than SVG, positioned over the display
       * rect (x 40..170, y 22..74 of the 210x160 viewBox). It steps down a
       * size as the number grows so four figures still fit on the screen.
       */}
      <div
        className="pointer-events-none absolute flex items-center justify-center"
        style={{
          left: `${(40 / 210) * 100}%`,
          width: `${(130 / 210) * 100}%`,
          top: `${(22 / 160) * 100}%`,
          height: `${(52 / 160) * 100}%`,
        }}
      >
        <span
          className="font-rounded font-bold leading-none text-[#3F4A28]"
          style={{ fontSize: amountFontSize(amount) }}
        >
          {amount}
        </span>
      </div>
    </div>
  );
}
