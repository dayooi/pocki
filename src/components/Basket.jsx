/**
 * The wire shopping basket.
 *
 * Drawn in three layers so contents genuinely sit *inside* it: the back of
 * the rim, then whatever is in the basket, then the front wires and rim over
 * the top. Anything dropped in is therefore occluded by the front mesh, which
 * is what sells the illusion.
 */

const VIEW_W = 240;
// Just clears the base's bow, so the basket sits down on the belt with no
// dead space beneath it.
const VIEW_H = 156;

// Rim ellipse and tapered body, in viewBox units.
const RIM_Y = 34;
const RIM_LEFT = 14;
const RIM_RIGHT = 226;
const RIM_BACK_BOW = 18; // How far the far edge of the rim arcs up.
const RIM_FRONT_BOW = 14; // How far the near edge dips down.
const BOTTOM_Y = 140;
const BOTTOM_LEFT = 56;
const BOTTOM_RIGHT = 184;
const BOTTOM_BOW = 10;

const WIRE = '#6B6F73';
const WIRE_LIGHT = '#8D9298';

const rimBack = `M${RIM_LEFT},${RIM_Y} Q120,${RIM_Y - RIM_BACK_BOW} ${RIM_RIGHT},${RIM_Y}`;
const rimFront = `M${RIM_LEFT},${RIM_Y} Q120,${RIM_Y + RIM_FRONT_BOW} ${RIM_RIGHT},${RIM_Y}`;
const bottom = `M${BOTTOM_LEFT},${BOTTOM_Y} Q120,${BOTTOM_Y + BOTTOM_BOW} ${BOTTOM_RIGHT},${BOTTOM_Y}`;

/** Quadratic bezier evaluated at t — used to hang wires off the rim curve. */
function quadAt(t, p0, p1, p2) {
  const inv = 1 - t;
  return inv * inv * p0 + 2 * inv * t * p1 + t * t * p2;
}

const VERTICAL_WIRES = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12;
  return {
    x1: quadAt(t, RIM_LEFT, 120, RIM_RIGHT),
    y1: quadAt(t, RIM_Y, RIM_Y + RIM_FRONT_BOW, RIM_Y),
    x2: quadAt(t, BOTTOM_LEFT, 120, BOTTOM_RIGHT),
    y2: quadAt(t, BOTTOM_Y, BOTTOM_Y + BOTTOM_BOW, BOTTOM_Y),
  };
});

/** Horizontal bands, interpolated between the rim's front arc and the base. */
const BANDS = [0.34, 0.66].map((k) => {
  const lerp = (a, b) => a + (b - a) * k;
  const left = lerp(RIM_LEFT, BOTTOM_LEFT);
  const right = lerp(RIM_RIGHT, BOTTOM_RIGHT);
  const y = lerp(RIM_Y, BOTTOM_Y);
  const bow = lerp(RIM_Y + RIM_FRONT_BOW, BOTTOM_Y + BOTTOM_BOW);
  return `M${left},${y} Q120,${bow} ${right},${y}`;
});

export default function Basket({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      {/* Back of the rim and the two handles — behind the contents. */}
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M78,32 C84,6 156,6 162,32"
          fill="none"
          stroke={WIRE_LIGHT}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={rimBack}
          fill="none"
          stroke={WIRE}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {/*
       * Contents. Inset to the rim opening so a sticker can never appear to
       * float outside the basket's mouth.
       */}
      <div
        className="absolute"
        style={{
          left: `${(RIM_LEFT / VIEW_W) * 100}%`,
          right: `${((VIEW_W - RIM_RIGHT) / VIEW_W) * 100}%`,
          top: `${((RIM_Y - 34) / VIEW_H) * 100}%`,
          bottom: `${((VIEW_H - BOTTOM_Y + 4) / VIEW_H) * 100}%`,
        }}
      >
        {children}
      </div>

      {/* Front mesh and rim — draws over the contents. */}
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="relative h-full w-full"
        aria-hidden="true"
      >
        {VERTICAL_WIRES.map((wire, index) => (
          <line
            key={index}
            {...wire}
            stroke={WIRE}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
        ))}

        {BANDS.map((band, index) => (
          <path
            key={index}
            d={band}
            fill="none"
            stroke={WIRE}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
        ))}

        <path
          d={bottom}
          fill="none"
          stroke={WIRE}
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        <path
          d={rimFront}
          fill="none"
          stroke={WIRE}
          strokeWidth="4.6"
          strokeLinecap="round"
        />

        {/* Edge posts, slightly heavier so the basket reads as solid. */}
        <path
          d={`M${RIM_LEFT},${RIM_Y} L${BOTTOM_LEFT},${BOTTOM_Y}`}
          stroke={WIRE}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${RIM_RIGHT},${RIM_Y} L${BOTTOM_RIGHT},${BOTTOM_Y}`}
          stroke={WIRE}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Where each item sits in the pile.
 *
 * Items fan along a shallow arc — later ones in front — and shrink as the
 * basket fills. The width and spread are tuned together: at every count, the
 * outermost sticker's far edge has to stay inside the basket's mouth, or the
 * pile looks spilled rather than packed.
 */
export function pileSlot(index, count) {
  const t = count === 1 ? 0.5 : index / (count - 1);
  const spread = Math.min(0.56, 0.16 + count * 0.1);
  const width = Math.max(28, 50 - count * 4);
  const left = 0.5 + (t - 0.5) * spread;

  return {
    left: `${left * 100}%`,
    // Shallow arc, so the middle of the fan rides a little higher.
    bottom: `${2 + Math.sin(t * Math.PI) * 7}%`,
    width: `${width}%`,
    zIndex: index + 1,
  };
}
