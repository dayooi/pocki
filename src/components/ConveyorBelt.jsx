/**
 * The checkout conveyor belt the basket rides in on.
 *
 * The moving surface is a CSS repeating-gradient rather than SVG, because a
 * background-position animation runs on the compositor and stays smooth while
 * the basket and sticker are animating on top of it.
 */
export default function ConveyorBelt({ running = true, className = '' }) {
  const rollers = Array.from({ length: 9 });

  return (
    <div className={`w-full select-none ${className}`} aria-hidden="true">
      {/* Belt surface */}
      <div className="relative h-[18px] w-full overflow-hidden rounded-[3px] border-y-2 border-belt-dark/70 bg-belt">
        <div
          className={[
            'absolute inset-0 opacity-70',
            running ? 'animate-belt-scroll' : '',
          ].join(' ')}
          style={{
            backgroundImage:
              'repeating-linear-gradient(100deg, rgba(95,100,106,0.55) 0 3px, transparent 3px 24px)',
            backgroundSize: '72px 100%',
          }}
        />
        <div className="absolute inset-x-0 top-0 h-[6px] bg-white/25" />
      </div>

      {/* Rollers */}
      <div className="flex items-start justify-between px-1">
        {rollers.map((_, index) => (
          <svg
            key={index}
            viewBox="0 0 32 32"
            className={[
              'h-[26px] w-[26px] text-belt-dark',
              running ? 'animate-spin [animation-duration:900ms]' : '',
            ].join(' ')}
          >
            <circle
              cx="16"
              cy="16"
              r="13"
              fill="#CFD2D6"
              stroke="currentColor"
              strokeWidth="2.4"
            />
            <circle
              cx="16"
              cy="16"
              r="4.6"
              fill="#8B9096"
              stroke="currentColor"
              strokeWidth="2"
            />
            {/* Spoke, so the rotation is actually visible. */}
            <line
              x1="16"
              y1="4.4"
              x2="16"
              y2="11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>
    </div>
  );
}
