import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneFrame from '../components/PhoneFrame.jsx';
import HandButton from '../components/HandButton.jsx';
import Sticker from '../components/Sticker.jsx';
import Sparkles from '../components/Sparkles.jsx';
import { RetakeIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import {
  makeCutoutSticker,
  makeIconSticker,
  makeInstantSticker,
} from '../lib/sticker.js';

/**
 * "Looks good?" — and the screen where the app used to sit and wait.
 *
 * The instant sticker appears as soon as the photo is decoded, so "add to
 * basket" is live immediately. The background cutout runs alongside it and
 * quietly replaces the artwork if it lands first. If the user has already
 * moved on, it replaces the *stored* sticker instead — the promise outlives
 * this screen on purpose.
 */
export default function ConfirmScreen() {
  const navigate = useNavigate();
  const { peekPending, takePending, addSave, updateSave } = useSaves();

  const [result, setResult] = useState(null);
  const [refining, setRefining] = useState(false);
  const [cutoutMissed, setCutoutMissed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);

  // Holds the in-flight cutout so `addToBasket` can hand it off rather than
  // wait for it.
  const cutoutRef = useRef(null);

  // StrictMode mounts effects twice in development, and neither of these is
  // work worth doing speculatively.
  const startedRef = useRef(false);

  useEffect(() => {
    const pending = peekPending();
    if (!pending?.photo && !pending?.icon) {
      navigate('/camera', { replace: true });
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;

    // An icon has nothing to cut out — it is already final.
    if (pending.icon) {
      makeIconSticker(pending.icon)
        .then((made) => setResult({ ...made, category: pending.icon.category }))
        .catch((error) => {
          console.error('[pocki] could not build icon sticker', error);
          setFailed(true);
        });
      return;
    }

    makeInstantSticker(pending.photo)
      .then(setResult)
      .catch((error) => {
        console.error('[pocki] could not build sticker', error);
        setFailed(true);
      });

    setRefining(true);
    cutoutRef.current = makeCutoutSticker(pending.photo)
      .then((cutout) => {
        setRefining(false);
        // Only upgrade the on-screen sticker if the user is still here; once
        // they've tapped through, `addToBasket` owns this result.
        if (cutout) setResult((current) => (current?.saved ? current : cutout));
        else setCutoutMissed(true);
        return cutout;
      })
      .catch(() => {
        setRefining(false);
        return null;
      });
  }, [peekPending, navigate]);

  async function addToBasket() {
    if (!result || adding) return;
    setAdding(true);
    takePending();

    // Mark the displayed result as committed so a late cutout doesn't swap
    // the artwork out from under a screen that is already navigating away.
    setResult((current) => ({ ...current, saved: true }));

    const save = await addSave(result);
    navigate(`/basket?drop=${save.id}`, { replace: true });

    // Keep going after the screen is gone: if the cutout lands later, it
    // replaces the stored sticker in place.
    const pendingCutout = cutoutRef.current;
    if (pendingCutout && !result.cutout) {
      pendingCutout.then((cutout) => {
        if (!cutout) return;
        updateSave(save.id, {
          sticker: cutout.sticker,
          thumb: cutout.thumb,
          cutout: true,
        });
      });
    }
  }

  function retake() {
    takePending();
    navigate('/camera', { replace: true });
  }

  return (
    <PhoneFrame>
      <div className="flex flex-1 flex-col px-8">
        <header
          className="text-center"
          style={{ paddingTop: 'calc(var(--inset-top) + 2.5rem)' }}
        >
          <h1 className="font-rounded text-[30px] font-semibold leading-tight airy text-pencil">
            {failed
              ? 'hmm, that didn’t work'
              : result
                ? 'looks good!'
                : 'one sec…'}
          </h1>
          <p className="mt-2 font-rounded text-[17px] airy text-pencil-soft">
            {failed
              ? 'try taking that photo again'
              : result
                ? 'add to your basket?'
                : 'making your sticker'}
          </p>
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
            <div className="h-[220px] w-[220px] animate-gentle-bob rounded-[28px] border-2 border-dashed border-pencil/25 bg-paper-deep/40" />
          )}
        </div>

        <div className="flex flex-col items-center gap-4 pb-10">
          {failed ? (
            <HandButton size="lg" onClick={retake}>
              try again
            </HandButton>
          ) : (
            <>
              <HandButton
                size="lg"
                onClick={addToBasket}
                disabled={!result || adding}
              >
                add to basket
              </HandButton>
              <div className="flex h-6 items-center">
                {refining && result ? (
                  <span className="font-rounded text-[14px] airy text-pencil-faint">
                    tidying up the edges…
                  </span>
                ) : cutoutMissed ? (
                  /*
                   * Say so rather than quietly handing back a square photo —
                   * otherwise a crop where a cutout was expected reads as the
                   * app being broken.
                   */
                  <span className="font-rounded text-[14px] airy text-pencil-faint">
                    couldn’t trim the background — kept the photo as it is
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={retake}
                    className="flex items-center gap-1.5 font-rounded text-[16px] airy text-pencil-soft"
                  >
                    <RetakeIcon size={18} />
                    retake
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </PhoneFrame>
  );
}
