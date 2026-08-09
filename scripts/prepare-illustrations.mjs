/**
 * Turn the raw illustration squares into web-ready cutouts.
 *
 * Run with `npm run assets`. Reads `src/assets/illustration/raw/*.png` and
 * writes trimmed, transparent WebP next to it.
 *
 * The background is removed by flooding inwards from the border rather than
 * by keying the colour globally. Several of these pieces have light regions
 * inside them — the belt's top surface, the register's white body, the
 * banknote's cream field — that sit within any tolerance wide enough to catch
 * the paper. A global key punches holes through them; a flood stops at the
 * first dark outline it meets. It also does exactly the right thing for the
 * basket, whose mesh gaps *are* connected to the outside and should end up
 * transparent so a sticker behind it shows through.
 */
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(HERE, '..', 'src', 'assets', 'illustration', 'raw');
const OUT = path.join(HERE, '..', 'src', 'assets', 'illustration');

/**
 * Output width per asset, sized at roughly 3x its largest on-screen use.
 * Anything not listed here is treated as reference material and skipped.
 */
const ASSETS = {
  basket: { width: 820 },
  belt: { width: 1000 },
  register: { width: 780 },
  'register-open': { width: 780 },
  coin: { width: 320 },
  banknote: { width: 620 },
  coffee: { width: 460 },
  bags: { width: 600 },
  bouquet: { width: 260 },
};

// Colour distances (0-441) marking definite background and definite artwork.
// Between the two, alpha ramps — which is what keeps watercolour edges soft
// instead of stair-stepped. SOLID_BG has to clear the paper's own texture
// noise, or the whole sheet survives as a faint ghost and the trim box then
// snaps to the full frame.
const SOLID_BG = 22;
const EDGE_BG = 52;

// Alpha below this is paper grain rather than artwork, so snap it to nothing.
const ALPHA_FLOOR = 26;

// The generator stamps an "AI" badge into the top-left corner. Painting it
// out with the background colour before flooding removes it; leaving it would
// survive the flood as artwork and then anchor the trim box to the corner.
const BADGE_W = 0.13;
const BADGE_H = 0.12;

function sampleBackground(data, width, height, channels) {
  // Top-right corner: the badge is top-left and every piece is centred.
  const samples = [];
  for (let y = 4; y < 24; y += 2) {
    for (let x = width - 24; x < width - 4; x += 2) {
      const i = (y * width + x) * channels;
      samples.push([data[i], data[i + 1], data[i + 2]]);
    }
  }
  const total = samples.reduce(
    (acc, [r, g, b]) => [acc[0] + r, acc[1] + g, acc[2] + b],
    [0, 0, 0]
  );
  return total.map((v) => Math.round(v / samples.length));
}

function distance(data, i, [br, bg, bb]) {
  const dr = data[i] - br;
  const dg = data[i + 1] - bg;
  const db = data[i + 2] - bb;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Mark every pixel reachable from the border through background-ish colour.
 * Iterative BFS over a flat queue — a recursive fill blows the stack at this
 * resolution.
 */
function floodFromBorder(data, width, height, channels, bg) {
  const outside = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const consider = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const p = y * width + x;
    if (outside[p]) return;
    if (distance(data, p * channels, bg) > EDGE_BG) return;
    outside[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < width; x += 1) {
    consider(x, 0);
    consider(x, height - 1);
  }
  for (let y = 0; y < height; y += 1) {
    consider(0, y);
    consider(width - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % width;
    const y = (p - x) / width;
    consider(x + 1, y);
    consider(x - 1, y);
    consider(x, y + 1);
    consider(x, y - 1);
  }

  return outside;
}

function contentBounds(data, width, height, channels, threshold = 8) {
  let top = height;
  let left = width;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * channels + 3] > threshold) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }

  if (right < 0) return null;
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

async function processOne(name, options) {
  const input = path.join(RAW, `${name}.png`);
  const image = sharp(input).ensureAlpha();
  const { data, info } = await image
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const bg = sampleBackground(data, width, height, channels);

  // Paint the badge out so the flood swallows it.
  const badgeW = Math.round(width * BADGE_W);
  const badgeH = Math.round(height * BADGE_H);
  for (let y = 0; y < badgeH; y += 1) {
    for (let x = 0; x < badgeW; x += 1) {
      const i = (y * width + x) * channels;
      data[i] = bg[0];
      data[i + 1] = bg[1];
      data[i + 2] = bg[2];
    }
  }

  const outside = floodFromBorder(data, width, height, channels, bg);

  let cleared = 0;
  for (let p = 0; p < width * height; p += 1) {
    if (!outside[p]) continue;
    const i = p * channels;
    const dist = distance(data, i, bg);
    // Ramp between the two thresholds so soft watercolour edges and cast
    // shadows fade out instead of being cut off square.
    const solidity = Math.min(
      1,
      Math.max(0, (dist - SOLID_BG) / (EDGE_BG - SOLID_BG))
    );
    const alpha = Math.round(data[i + 3] * solidity);
    data[i + 3] = alpha < ALPHA_FLOOR ? 0 : alpha;
    if (solidity < 1) cleared += 1;
  }

  const bounds = contentBounds(data, width, height, channels);
  if (!bounds) throw new Error(`${name}: nothing left after keying`);

  const output = path.join(OUT, `${name}.webp`);
  const info2 = await sharp(data, { raw: { width, height, channels } })
    .extract(bounds)
    .resize({ width: options.width, withoutEnlargement: true })
    .webp({ quality: 90, effort: 6 })
    .toFile(output);

  const clearedPct = ((cleared / (width * height)) * 100).toFixed(1);
  console.log(
    `${name.padEnd(15)} bg rgb(${bg.join(',')})  ` +
      `trim ${bounds.width}x${bounds.height}  ` +
      `out ${info2.width}x${info2.height}  ` +
      `${(info2.size / 1024).toFixed(0)}kB  ` +
      `keyed ${clearedPct}%`
  );
}

await mkdir(OUT, { recursive: true });

const present = (await readdir(RAW))
  .filter((file) => file.endsWith('.png'))
  .map((file) => path.basename(file, '.png'));

for (const name of present) {
  const options = ASSETS[name];
  if (!options) {
    console.log(`${name.padEnd(15)} skipped (reference only)`);
    continue;
  }
  await processOne(name, options);
}
