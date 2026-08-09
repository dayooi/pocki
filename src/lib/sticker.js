/**
 * Photo -> sticker.
 *
 * Two ways to get there, and the fast one is never blocked by the slow one:
 *
 *   makeInstantSticker  a rounded crop with the sticker border. Milliseconds,
 *                       no network, no model. This is what the user sees.
 *   makeCutoutSticker   the same border around an ML background removal.
 *                       Seconds, and minutes the very first time while the
 *                       model downloads.
 *
 * The confirm screen shows the instant one immediately and swaps in the cutout
 * if it arrives before the user moves on; if they've already moved on, the
 * cutout replaces the stored sticker in the background. Waiting on the model
 * before showing anything is what made this feel broken.
 *
 * `warmCutout()` starts the download early — the moment the camera opens —
 * so by the time a photo exists the model is usually ready.
 */

/*
 * Where the cutout model's weights are fetched from. The default is the
 * vendor's CDN, because the data package is ~220 MB unpacked and has no
 * business in this repo. Point this at your own origin to self-host — the
 * files are cached by the service worker after the first run either way.
 */
const MODEL_PUBLIC_PATH =
  import.meta.env.VITE_BG_REMOVAL_PUBLIC_PATH || undefined;

// The quantised variant. Meaningfully smaller to download and quicker to run
// than the fp16 default, and at sticker size the quality difference doesn't
// survive being shrunk into a basket.
const MODEL = 'isnet_quint8';

const MAX_EDGE = 1024;
const THUMB_EDGE = 200;
const OUTLINE_RATIO = 0.028; // Border thickness relative to the longest edge.
const MIN_OUTLINE = 8;
const MAX_OUTLINE = 26;

function modelConfig(extra = {}) {
  return {
    model: MODEL,
    output: { format: 'image/png' },
    ...(MODEL_PUBLIC_PATH ? { publicPath: MODEL_PUBLIC_PATH } : {}),
    ...extra,
  };
}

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
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

function canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error('Could not encode the sticker.')),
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
    .drawImage(
      canvas,
      left,
      top,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );
  return trimmed;
}

/**
 * Draw the white sticker border by stamping the artwork's silhouette in a ring
 * of offsets, filling that union with white, then laying the artwork on top.
 *
 * Two radii are stamped rather than one: a single ring at full thickness
 * leaves scalloped gaps between stamps on concave edges, and the inner ring
 * fills them in.
 */
function addOutline(artwork) {
  const thickness = Math.round(
    Math.min(
      MAX_OUTLINE,
      Math.max(
        MIN_OUTLINE,
        Math.max(artwork.width, artwork.height) * OUTLINE_RATIO
      )
    )
  );
  const pad = thickness + 4;

  const width = artwork.width + pad * 2;
  const height = artwork.height + pad * 2;

  const silhouette = makeCanvas(width, height);
  const silhouetteCtx = silhouette.getContext('2d');

  const STAMPS = 32;
  for (const radius of [thickness, thickness * 0.55]) {
    for (let i = 0; i < STAMPS; i += 1) {
      const angle = (i / STAMPS) * Math.PI * 2;
      silhouetteCtx.drawImage(
        artwork,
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
  ctx.drawImage(artwork, pad, pad);

  return out;
}

/** Centre-crop to a rounded square — the instant, no-ML shape. */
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

/** Border the artwork and encode both sizes. */
async function finish(artwork, cutout) {
  const outlined = addOutline(artwork);
  const [sticker, thumb] = await Promise.all([
    canvasToBlob(outlined),
    makeThumb(outlined),
  ]);
  return { sticker, thumb, cutout };
}

/** The photo, scaled down to working size. */
async function scaled(photo) {
  const bitmap = await toBitmap(photo);
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_EDGE);
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  return { bitmap, canvas };
}

/**
 * Start fetching the cutout model. Safe to call repeatedly — the work happens
 * once and later callers get the same promise. Never rejects: a warm-up that
 * fails is not an error the caller can do anything about, and the real run
 * will surface it.
 */
let warmPromise = null;
export function warmCutout() {
  if (!warmPromise) {
    warmPromise = import('@imgly/background-removal')
      .then(({ preload }) => preload(modelConfig()))
      .catch((error) => {
        console.warn('[pocki] could not preload the cutout model', error);
      });
  }
  return warmPromise;
}

/**
 * A sticker in milliseconds: rounded crop, white border, no model involved.
 * @returns {Promise<{ sticker: Blob, thumb: Blob, cutout: false }>}
 */
export async function makeInstantSticker(photo) {
  const { bitmap } = await scaled(photo);
  return finish(roundedCrop(bitmap), false);
}

/**
 * The proper cutout. Slow, and the first call pays for the model download.
 *
 * @param {Blob} photo
 * @param {(progress: number) => void} [onProgress] 0..1, download then run.
 * @returns {Promise<{ sticker: Blob, thumb: Blob, cutout: true } | null>}
 *   `null` when the cutout could not run at all — offline on the first photo,
 *   or a browser without the WASM features the model needs. Callers keep
 *   whatever `makeInstantSticker` gave them.
 */
export async function makeCutoutSticker(photo, onProgress) {
  try {
    const { canvas } = await scaled(photo);
    const asJpeg = await canvasToBlob(canvas, 'image/jpeg', 0.92);

    // Loaded lazily: this pulls a multi-megabyte model, and the instant path
    // should never pay for it.
    const { removeBackground } = await import('@imgly/background-removal');

    const cutoutBlob = await removeBackground(
      asJpeg,
      modelConfig({
        progress: (_key, current, total) => {
          if (onProgress && total) onProgress(Math.min(1, current / total));
        },
      })
    );

    const cutoutBitmap = await toBitmap(cutoutBlob);
    const cutoutCanvas = makeCanvas(cutoutBitmap.width, cutoutBitmap.height);
    cutoutCanvas.getContext('2d').drawImage(cutoutBitmap, 0, 0);

    return finish(trimTransparent(cutoutCanvas), true);
  } catch (error) {
    console.warn('[pocki] background removal unavailable', error);
    return null;
  }
}

const ICON_CANVAS = 460;

/**
 * A sticker from a drawn icon, for when there's no photo to take. Rendered
 * through the same border and shadow as a photo sticker so the two sit
 * together in the basket without looking like different things.
 */
export async function makeIconSticker(icon) {
  const canvas = makeCanvas(ICON_CANVAS, ICON_CANVAS);
  const ctx = canvas.getContext('2d');
  const radius = ICON_CANVAS * 0.17;

  ctx.beginPath();
  ctx.roundRect(0, 0, ICON_CANVAS, ICON_CANVAS, radius);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.fillStyle = icon.tint;
  ctx.globalAlpha = 0.34;
  ctx.fill();
  ctx.globalAlpha = 1;

  const svg = iconSvgDocument(icon);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Could not draw that icon.'));
      img.src = url;
    });
    const inset = ICON_CANVAS * 0.2;
    ctx.drawImage(
      img,
      inset,
      inset,
      ICON_CANVAS - inset * 2,
      ICON_CANVAS - inset * 2
    );
  } finally {
    URL.revokeObjectURL(url);
  }

  return finish(canvas, false);
}

/** Standalone SVG document for an icon, so it can be drawn onto a canvas. */
function iconSvgDocument(icon, size = 320) {
  const paths = icon.paths.map((d) => `<path d="${d}"/>`).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ` +
    `width="${size}" height="${size}">` +
    `<g fill="none" stroke="#2B2A28" stroke-width="1.45" ` +
    `stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`
  );
}
