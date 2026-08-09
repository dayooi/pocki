import { motion } from 'framer-motion';
import { ITEM_ICONS } from '../lib/itemIcons.js';
import { CloseIcon } from './Icons.jsx';

/**
 * The no-photo path: a sheet of drawn stand-ins, over the camera.
 *
 * Picking one skips the whole capture pipeline — there's no image to cut out,
 * so the sticker is ready immediately.
 */
export default function IconPicker({ onPick, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col justify-end bg-black/55"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        onClick={(event) => event.stopPropagation()}
        className="paper-grain relative rounded-t-[26px] bg-paper px-6 pt-5"
        style={{ paddingBottom: 'calc(var(--inset-bottom) + 1.5rem)' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-rounded text-[21px] font-semibold airy text-pencil">
              pick an icon
            </h2>
            <p className="font-rounded text-[14px] airy text-pencil-soft">
              for when there’s no photo to take
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-pencil-soft active:scale-90"
          >
            <CloseIcon size={22} />
          </button>
        </div>

        <ul className="grid max-h-[46vh] grid-cols-4 gap-3 overflow-y-auto no-scrollbar pb-1">
          {ITEM_ICONS.map((icon) => (
            <li key={icon.id}>
              <button
                type="button"
                onClick={() => onPick(icon)}
                className="flex w-full flex-col items-center gap-1.5 active:scale-95"
              >
                <span
                  className="flex aspect-square w-full items-center justify-center rounded-[18px] border-2 border-pencil/15"
                  style={{ backgroundColor: `${icon.tint}57` }}
                >
                  <IconGlyph icon={icon} />
                </span>
                <span className="truncate text-center font-rounded text-[11px] leading-tight airy text-pencil-soft">
                  {icon.label}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  );
}

/** The same paths the sticker pipeline rasterises, drawn as JSX. */
export function IconGlyph({ icon, size = 34 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <g
        fill="none"
        stroke="#2B2A28"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icon.paths.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
    </svg>
  );
}
