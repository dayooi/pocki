import basketUrl from '../assets/illustration/basket.webp';

/**
 * The wire basket.
 *
 * Contents are rendered *behind* the artwork rather than clipped into it.
 * The basket is drawn front-on and its mesh gaps are transparent, so an item
 * placed behind shows through them with the wires crossing over the top —
 * which is exactly how something sitting in a real basket looks. No
 * front/back split of the artwork is needed.
 */

const ASPECT = 791 / 594;

/**
 * The interior, as insets on the artwork's own box: inside the side posts,
 * below the top rim, above the base. Items are laid out within this, so the
 * pile can never appear to hover outside the basket.
 */
const INTERIOR = { left: '8%', right: '8%', top: '8%', bottom: '10%' };

export default function Basket({ children, className = '' }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: ASPECT }}>
      <div
        className="absolute"
        style={{
          left: INTERIOR.left,
          right: INTERIOR.right,
          top: INTERIOR.top,
          bottom: INTERIOR.bottom,
        }}
      >
        {children}
      </div>

      {/*
       * Drawn last so the wires cross over the contents, and click-through so
       * the stickers underneath stay tappable.
       */}
      <img
        src={basketUrl}
        alt=""
        draggable="false"
        className="pointer-events-none relative h-full w-full select-none object-contain"
      />
    </div>
  );
}

/**
 * Where each item sits in the pile.
 *
 * Items fan along a shallow arc — later ones in front — and shrink as the
 * basket fills. Width and spread are tuned together: at every count, the
 * outermost sticker's far edge has to stay inside the interior box, or the
 * pile looks spilled rather than packed.
 */
export function pileSlot(index, count) {
  const t = count === 1 ? 0.5 : index / (count - 1);
  const spread = Math.min(0.52, 0.14 + count * 0.09);
  const width = Math.max(36, 60 - count * 4);
  const left = 0.5 + (t - 0.5) * spread;

  return {
    left: `${left * 100}%`,
    // Shallow arc, so the middle of the fan rides a little higher.
    bottom: `${2 + Math.sin(t * Math.PI) * 8}%`,
    width: `${width}%`,
    zIndex: index + 1,
  };
}
