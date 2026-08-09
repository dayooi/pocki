import useBlobUrl from '../hooks/useBlobUrl.js';

/**
 * A sticker image. The white border and shadow are already baked into the
 * pixels by `lib/sticker.js`, so all this adds is the slight tilt that keeps
 * stickers from sitting perfectly square on the page.
 */
export default function Sticker({
  blob,
  src,
  alt = '',
  tilt = 0,
  className = '',
  style,
}) {
  const blobUrl = useBlobUrl(blob);
  const url = src ?? blobUrl;

  if (!url) {
    return (
      <div
        className={`rounded-2xl bg-paper-deep/70 ${className}`}
        style={style}
        aria-hidden="true"
      />
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      draggable="false"
      className={`select-none object-contain ${className}`}
      style={{ transform: tilt ? `rotate(${tilt}deg)` : undefined, ...style }}
    />
  );
}

/**
 * Deterministic per-item tilt. Random tilt on every render makes the basket
 * twitch whenever React re-renders it.
 */
export function tiltFor(id, max = 7) {
  let hash = 0;
  for (let i = 0; i < String(id).length; i += 1) {
    hash = (hash * 31 + String(id).charCodeAt(i)) | 0;
  }
  return ((Math.abs(hash) % (max * 20)) / 10 - max).toFixed(1) * 1;
}
