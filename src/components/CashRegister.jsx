import Sparkles from './Sparkles.jsx';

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

      {/* The total, set in the handwriting rather than drawn as SVG text. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[94px] items-center justify-center">
        <span className="mt-[6px] font-display text-[40px] font-bold leading-none text-[#3F4A28]">
          {amount}
        </span>
      </div>
    </div>
  );
}
