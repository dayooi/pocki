import beltUrl from '../assets/illustration/belt.webp';

/**
 * The checkout belt the basket rides in on.
 *
 * Static. The artwork is one painted unit — rounded ends, five rollers fixed
 * in place — so there is no surface to scroll and no roller to spin
 * separately. The motion in this scene is the basket travelling across it.
 */
export default function ConveyorBelt({ className = '' }) {
  return (
    <img
      src={beltUrl}
      alt=""
      draggable="false"
      className={`w-full select-none ${className}`}
    />
  );
}

/**
 * Where the belt's top surface sits, measured up from the bottom of the
 * artwork. The basket is parked here so it rests on the belt rather than
 * floating over it.
 */
export const BELT_SURFACE = '64%';
