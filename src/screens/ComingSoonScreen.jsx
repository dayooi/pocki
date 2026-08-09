import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { useSaves } from '../store/SavesContext.jsx';

/** Placeholder for the tabs arriving in the next pass. */
export default function ComingSoonScreen({ title, blurb }) {
  const { basket } = useSaves();

  return (
    <PhoneFrame>
      <div className="screen-pad flex flex-1 flex-col items-center justify-center gap-3 px-12 text-center">
        <h1 className="font-hand text-[28px] airy text-pencil">{title}</h1>
        <p className="font-hand text-[17px] leading-relaxed airy text-pencil-soft">
          {blurb}
        </p>
      </div>
      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}
