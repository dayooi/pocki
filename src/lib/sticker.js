/**
 * Photo -> sticker.
 *
 * Two stages, deliberately separable so a failure in the first still yields
 * something usable:
 *
 *   1. Cut the subject out of the photo (ML background removal, in-browser).
 *   2. Draw the white sticker border and shadow around whatever alpha we got.
 *
 * If stage 1 fails — offline on first run, or a browser without the WASM
 * features the model needs — we fall back to a rounded-square crop of the raw
 * photo. Stage 2 runs either way, so the result still looks like a sticker
 * rather than a bare snapshot, and callers can tell the two apart via
 * `cutout: false`.
 */

/*
 * Where the cutout model's weights are fetched from. The default is the
 * vendor's CDN, because the data package is ~220 MB unpacked and has no
 * business in this repo. Point this at your own origin to self-host — the
 * files are cached by the service worker after the first run either way.
 */
const MODEL_PUBLIC_PATH = import.meta.env.VITE_BG_REMOVAL_PUBLIC_PATH || undefined;

const MAX_EDGE = 1024;
const THUMB_EDGE = 200;
const OUTLINE_RATIO = 0.028; // Border thickness relative to the longest edge.
const MIN_OUTLINE = 8;
const MAX_OUTLINE = 26;

/** Decode a Blob/File into a bitmap, preferring the off-main-thread path. */
async function toBitmap(source) {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(source);
  }
  const url = URL.createObjectURL(source);
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not decode that image.'));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function fitWithin(width, height, maxEdge) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('Could not encode the sticker.')),
      type,
      quality
    );
  });
}

/**
 * Crop transparent margins so the sticker sits tight in its own box. Without
 * this, a subject in the corner of the frame keeps all that empty space and
 * renders tiny inside the basket.
 */
function trimTransparent(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);

  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      // Ignore near-transparent pixels; model output has soft, noisy edges.
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }

  // Fully transparent — the model found no subject. Leave the canvas alone.
  if (right < 0 || bottom < 0) return canvas;

  const cropWidth = right - left + 1;
  const cropHeight = bottom - top + 1;
  if (cropWidth === width && cropHeight === height) return canvas;

  const trimmed = makeCanvas(cropWidth, cropHeight);
  trimmed
    .getContext('2d')
    .drawImage(canvas, left, top, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
  return trimmed;
}

/**
 * Draw the white sticker border by stamping the cutout's silhouette in a ring
 * of offsets, filling that union with white, then laying the artwork on top.
 *
 * Two radii are stamped rather than one: a single ring at full thickness
 * leaves scalloped gaps between stamps on concave edges, and the inner ring
 * fills them in.
 */
function addOutline(cutout) {
  const thickness = Math.round(
    Math.min(
      MAX_OUTLINE,
      Math.max(MIN_OUTLINE, Math.max(cutout.width, cutout.height) * OUTLINE_RATIO)
    )
  );
  const pad = thickness + 4;

  const width = cutout.width + pad * 2;
  const height = cutout.height + pad * 2;

  const silhouette = makeCanvas(width, height);
  const silhouetteCtx = silhouette.getContext('2d');

  const STAMPS = 32;
  for (const radius of [thickness, thickness * 0.55]) {
    for (let i = 0; i < STAMPS; i += 1) {
      const angle = (i / STAMPS) * Math.PI * 2;
      silhouetteCtx.drawImage(
        cutout,
        pad + Math.cos(angle) * radius,
        pad + Math.sin(angle) * radius
      );
    }
  }

  // Recolour the accumulated silhouette to solid white, keeping its alpha.
  silhouetteCtx.globalCompositeOperation = 'source-in';
  silhouetteCtx.fillStyle = '#FFFFFF';
  silhouetteCtx.fillRect(0, 0, width, height);
  silhouetteCtx.globalCompositeOperation = 'source-over';

  const out = makeCanvas(width, height);
  const ctx = out.getContext('2d');

  // The border carries the shadow; the artwork on top must not double it.
  ctx.shadowColor = 'rgba(43, 42, 40, 0.28)';
  ctx.shadowBlur = thickness * 0.9;
  ctx.shadowOffsetY = thickness * 0.35;
  ctx.drawImage(silhouette, 0, 0);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.drawImage(cutout, pad, pad);

  return out;
}

/** Centre-crop to a rounded square — the no-ML fallback shape. */
function roundedCrop(bitmap) {
  const edge = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(edge, MAX_EDGE);
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  const radius = size * 0.14;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.clip();
  ctx.drawImage(
    bitmap,
    (bitmap.width - edge) / 2,
    (bitmap.height - edge) / 2,
    edge,
    edge,
    0,
    0,
    size,
    size
  );

  return canvas;
}

async function makeThumb(canvas) {
  const { width, height } = fitWithin(canvas.width, canvas.height, THUMB_EDGE);
  const thumb = makeCanvas(width, height);
  const ctx = thumb.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, 0, 0, width, height);
  return canvasToBlob(thumb);
}

/**
 * Turn a captured photo into a sticker.
 *
 * @param {Blob} photo
 * @param {(progress: number) => void} [onProgress] 0..1, for the cutout stage.
 * @returns {Promise<{ sticker: Blob, thumb: Blob, cutout: boolean }>}
 */
export async function makeSticker(photo, onProgress) {
  const bitmap = await toBitmap(photo);
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_EDGE);

  const scaled = makeCanvas(width, height);
  const scaledCtx = scaled.getContext('2d');
  scaledCtx.imageSmoothingQuality = 'high';
  scaledCtx.drawImage(bitmap, 0, 0, width, height);

  let artwork;
  let cutout = true;

  try {
    const scaledBlob = await canvasToBlob(scaled, 'image/jpeg', 0.92);

    // Loaded lazily: this pulls a multi-megabyte model, and the fallback path
    // should never pay for it.
    const { removeBackground } = await import('@imgly/background-removal');

    const cutoutBlob = await removeBackground(scaledBlob, {
      output: { format: 'image/png' },
      ...(MODEL_PUBLIC_PATH ? { publicPath: MODEL_PUBLIC_PATH } : {}),
      progress: (_key, current, total) => {
        if (onProgress && total) onProgress(Math.min(1, current / total));
      },
    });

    const cutoutBitmap = await toBitmap(cutoutBlob);
    const cutoutCanvas = makeCanvas(cutoutBitmap.width, cutoutBitmap.height);
    cutoutCanvas.getContext('2d').drawImage(cutoutBitmap, 0, 0);
    artwork = trimTransparent(cutoutCanvas);
  } catch (error) {
    // Offline on first run, or a browser the model can't use. Still a sticker,
    // just a square one.
    console.warn('[pocki] background removal unavailable, using crop', error);
    artwork = roundedCrop(bitmap);
    cutout = false;
  }

  const outlined = addOutline(artwork);

  const [sticker, thumb] = await Promise.all([
    canvasToBlob(outlined),
    makeThumb(outlined),
  ]);

  return { sticker, thumb, cutout };
}
