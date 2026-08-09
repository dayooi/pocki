import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import PhoneFrame from '../components/PhoneFrame.jsx';
import HandButton from '../components/HandButton.jsx';
import IconPicker from '../components/IconPicker.jsx';
import { CloseIcon, FlashIcon, LibraryIcon } from '../components/Icons.jsx';
import { useSaves } from '../store/SavesContext.jsx';
import { warmCutout } from '../lib/sticker.js';

const MODES = ['photo', 'square', 'pano'];

export default function CameraScreen() {
  const navigate = useNavigate();
  const { setPending } = useSaves();

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [error, setError] = useState(null);
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [mode, setMode] = useState('photo');
  const [capturing, setCapturing] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);

  /*
   * Start pulling the cutout model now. It is the slowest thing in the app by
   * a wide margin, and this is the earliest moment we know a photo is coming
   * — by the time the shutter fires it has usually finished.
   */
  useEffect(() => {
    warmCutout();
  }, []);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('This browser has no camera access. Pick a photo instead.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1920 },
          },
          audio: false,
        });

        // The screen may have unmounted while the permission prompt was up.
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const track = stream.getVideoTracks()[0];
        setTorchAvailable(Boolean(track?.getCapabilities?.().torch));
      } catch (cause) {
        if (cancelled) return;
        setError(
          cause?.name === 'NotAllowedError'
            ? 'Camera access was blocked. You can still pick a photo.'
            : 'No camera available. You can still pick a photo.'
        );
      }
    }

    start();
    return () => {
      cancelled = true;
      stopStream();
    };
  }, [stopStream]);

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track?.getCapabilities?.().torch) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      setTorchAvailable(false);
    }
  }

  function handOff(photo) {
    stopStream();
    setPending({ photo });
    navigate('/confirm', { replace: true });
  }

  function handOffIcon(icon) {
    stopStream();
    setPending({ icon });
    navigate('/confirm', { replace: true });
  }

  async function capture() {
    const video = videoRef.current;
    if (!video?.videoWidth || capturing) return;
    setCapturing(true);

    const { videoWidth: width, videoHeight: height } = video;
    const edge = Math.min(width, height);

    // `square` crops to the centre; `photo` and `pano` keep the full frame.
    const canvas = document.createElement('canvas');
    if (mode === 'square') {
      canvas.width = edge;
      canvas.height = edge;
      canvas
        .getContext('2d')
        .drawImage(
          video,
          (width - edge) / 2,
          (height - edge) / 2,
          edge,
          edge,
          0,
          0,
          edge,
          edge
        );
    } else {
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(video, 0, 0);
    }

    canvas.toBlob(
      (blob) => {
        setCapturing(false);
        if (blob) handOff(blob);
      },
      'image/jpeg',
      0.94
    );
  }

  function pickFromLibrary(event) {
    const file = event.target.files?.[0];
    if (file) handOff(file);
  }

  return (
    <PhoneFrame dark>
      <div className="relative flex flex-1 flex-col bg-[#141312]">
        {/* Top controls */}
        <div
          className="flex items-center justify-between px-5 pb-3"
          style={{ paddingTop: 'calc(var(--inset-top) + 1rem)' }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Cancel"
            className="p-1.5 text-white/90 active:scale-90"
          >
            <CloseIcon size={26} />
          </button>

          <button
            type="button"
            onClick={toggleTorch}
            aria-label="Flash"
            aria-pressed={torchOn}
            disabled={!torchAvailable}
            className={[
              'p-1.5 active:scale-90',
              torchOn ? 'text-[#F2C94C]' : 'text-white/90',
              torchAvailable ? '' : 'opacity-30',
            ].join(' ')}
          >
            <FlashIcon size={26} />
          </button>
        </div>

        {/* Viewfinder */}
        <div className="relative flex-1 overflow-hidden bg-[#1D1B19]">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className="h-full w-full object-cover"
          />

          {mode === 'square' && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-black/55" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-black/55" />
            </>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-[#1D1B19] px-9 text-center">
              <p className="font-rounded text-[19px] leading-relaxed airy text-white/80">
                {error}
              </p>
              <HandButton onClick={() => fileInputRef.current?.click()}>
                choose a photo
              </HandButton>
            </div>
          )}
        </div>

        {/* Shutter tray */}
        <div
          className="bg-[#141312] px-6 pt-4"
          style={{ paddingBottom: 'calc(var(--inset-bottom) + 1.25rem)' }}
        >
          <div className="mb-4 flex items-center justify-center gap-7">
            {MODES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setMode(option)}
                className={[
                  'font-rounded text-[15px] uppercase airier transition-colors',
                  option === mode ? 'text-[#F2C94C]' : 'text-white/55',
                ].join(' ')}
              >
                {option}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPickingIcon(true)}
              className="w-[46px] font-rounded text-[13px] leading-tight text-white/80 active:scale-90"
            >
              no
              <br />
              photo?
            </button>

            <button
              type="button"
              onClick={capture}
              disabled={Boolean(error) || capturing}
              aria-label="Take photo"
              className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-[3px] border-white/85 transition-transform duration-100 active:scale-90 disabled:opacity-40"
            >
              <span className="h-[62px] w-[62px] rounded-full bg-white" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Choose from library"
              className="w-[46px] p-1.5 text-white/90 active:scale-90"
            >
              <LibraryIcon size={30} />
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={pickFromLibrary}
        />

        <AnimatePresence>
          {pickingIcon && (
            <IconPicker
              onPick={handOffIcon}
              onClose={() => setPickingIcon(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </PhoneFrame>
  );
}
