import { useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import BottomNav from '../components/BottomNav.jsx';
import Sparkles from '../components/Sparkles.jsx';
import Sticker from '../components/Sticker.jsx';
import { CameraIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { formatMoney } from '../lib/money.js';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { recent, basket, basketTotal } = useSaves();

  return (
    <PhoneFrame>
      <div className="screen-pad flex flex-1 flex-col overflow-y-auto no-scrollbar px-7">
        <header className="pt-8 text-center">
          <h1 className="font-hand text-[34px] leading-[1.18] airy text-pencil">
            what did you
            <br />
            not buy today?
          </h1>
          <p className="mt-3 font-hand text-[17px] airy text-pencil-soft">
            tap the camera
          </p>
        </header>

        <div className="flex flex-1 items-center justify-center py-2">
          <button
            type="button"
            onClick={() => navigate('/camera')}
            aria-label="Add a save"
            className="relative flex h-[132px] w-[132px] items-center justify-center rounded-full transition-transform duration-150 active:scale-95"
          >
            <Sparkles
              className="absolute -top-1 left-1/2 h-24 w-24 -translate-x-1/2"
              count={5}
              spread={130}
              rotate={-90}
              radius={22}
              length={8}
            />
            <span className="wobble absolute inset-3 rounded-[30px] bg-blush" />
            <span className="relative text-pencil">
              <CameraIcon size={62} />
            </span>
          </button>
        </div>

        {basket.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('/basket')}
            className="mx-auto mb-6 font-hand text-[17px] airy text-ink hand-underline"
          >
            {basket.length} in your basket · {formatMoney(basketTotal)} saved today
          </button>
        )}

        <section className="pb-6">
          <h2 className="mb-3 font-hand text-[17px] airy text-pencil-soft">
            recent saves
          </h2>

          {recent.length === 0 ? (
            <p className="font-hand text-[16px] leading-relaxed airy text-pencil-faint">
              nothing yet — the first thing you walk away from shows up here.
            </p>
          ) : (
            <ul className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {recent.slice(0, 8).map((item) => (
                <li key={item.id} className="shrink-0">
                  <div className="wobble-soft flex h-[74px] w-[74px] items-center justify-center rounded-[14px] border-2 border-pencil/25 bg-paper p-1.5">
                    <Sticker
                      blob={item.thumb}
                      alt={item.name || 'a save'}
                      className="max-h-full max-w-full"
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <BottomNav basketCount={basket.length} />
    </PhoneFrame>
  );
}
