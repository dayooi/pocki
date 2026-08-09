import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import HandButton from '../components/HandButton.jsx';
import Sticker from '../components/Sticker.jsx';
import Sparkles from '../components/Sparkles.jsx';
import { RetakeIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { makeSticker } from '../lib/sticker.js';

export default function ConfirmScreen() {
  const navigate = useNavigate();
  const { peekPending, takePending, addSave } = useSaves();

  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);

  // StrictMode mounts effects twice in development; the model run is far too
  // expensive to do speculatively.
  const startedRef = useRef(false);

  useEffect(() => {
    const pending = peekPending();
    if (!pending?.photo) {
      navigate('/camera', { replace: true });
      return undefined;
    }
    if (startedRef.current) return undefined;
    startedRef.current = true;

    let cancelled = false;

    makeSticker(pending.photo, (value) => {
      if (!cancelled) setProgress(value);
    })
      .then((made) => {
        if (!cancelled) setResult(made);
      })
      .catch((error) => {
        console.error('[pocki] could not build sticker', error);
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [peekPending, navigate]);

  async function addToBasket() {
    if (!result || adding) return;
    setAdding(true);
    takePending();
    const save = await addSave(result);
    navigate(`/basket?drop=${save.id}`, { replace: true });
  }

  function retake() {
    takePending();
    navigate('/camera', { replace: true });
  }

  return (
    <PhoneFrame>
      <div className="screen-pad flex flex-1 flex-col px-8">
        <header className="pt-12 text-center">
          <h1 className="font-rounded text-[30px] leading-tight airy text-pencil">
            {failed ? 'hmm, that didn’t work' : result ? 'looks good!' : 'one sec…'}
          </h1>
          <p className="mt-2 font-rounded text-[17px] airy text-pencil-soft">
            {failed
              ? 'try taking that photo again'
              : result
                ? 'add to your basket?'
                : 'turning it into a sticker'}
          </p>

          {/*
           * Be upfront when the cutout didn't run — otherwise a square photo
           * where a cut-out sticker was expected just reads as broken.
           */}
          {result && !result.cutout && (
            <p className="mt-1.5 font-rounded text-[14px] airy text-pencil-faint">
              couldn’t trim the background this time — using the photo as it is
            </p>
          )}
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          {result ? (
            <div className="relative">
              <Sparkles
                className="absolute -left-9 bottom-4 h-16 w-16"
                rotate={185}
                spread={80}
                count={3}
              />
              <Sparkles
                className="absolute -right-9 top-2 h-16 w-16"
                rotate={-5}
                spread={80}
                count={3}
              />
              <Sticker
                blob={result.sticker}
                alt="Your sticker"
                tilt={-3}
                className="max-h-[300px] w-auto max-w-[74vw] md:max-w-[280px]"
              />
            </div>
          ) : (
            <ProcessingBadge failed={failed} progress={progress} />
          )}
        </div>

        <div className="flex flex-col items-center gap-4 pb-10">
          {failed ? (
            <HandButton size="lg" onClick={retake}>
              try again
            </HandButton>
          ) : (
            <>
              <HandButton size="lg" onClick={addToBasket} disabled={!result || adding}>
                add to basket
              </HandButton>
              <button
                type="button"
                onClick={retake}
                className="flex items-center gap-1.5 font-rounded text-[16px] airy text-pencil-soft"
              >
                <RetakeIcon size={18} />
                retake
              </button>
            </>
          )}
        </div>
      </div>
    </PhoneFrame>
  );
}

function ProcessingBadge({ failed, progress }) {
  if (failed) {
    return (
      <div className="wobble-soft flex h-[220px] w-[220px] items-center justify-center rounded-[28px] border-2 border-pencil/20 bg-paper-deep/50" />
    );
  }

  // The first run downloads the cutout model, which is worth narrating.
  const percent = Math.round(progress * 100);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="wobble-soft flex h-[220px] w-[220px] animate-gentle-bob items-center justify-center rounded-[28px] border-2 border-dashed border-pencil/25 bg-paper-deep/40" />
      <div className="h-[6px] w-[168px] overflow-hidden rounded-full bg-paper-deep">
        <div
          className="h-full rounded-full bg-blush transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(8, percent)}%` }}
        />
      </div>
      <p className="font-rounded text-[15px] airy text-pencil-faint">
        {percent > 0 && percent < 100
          ? 'cutting it out…'
          : 'warming up the scissors…'}
      </p>
    </div>
  );
}
