# pocki

Track the money you *didn't* spend.

You walk past the matcha latte. You don't buy it. pocki takes a photo, turns it
into a sticker, drops it into a basket on a conveyor belt, and rings it up at a
cashier so you can see what walking away was worth today.

## Getting around

Three tabs, with capture raised in the middle because it's the one thing the
app exists to do:

```
[ goal ]        ( camera )        [ calendar ]
```

The capture flow hangs off that middle button:

```
camera  →  confirm  →  basket  →  receipt
  │          │           │           │
 take       photo      sticker    today's total,
 the        becomes    drops in   itemised, with
 photo      a sticker  on the     every sticker
                       belt
```

The basket and receipt are steps in that flow rather than destinations — they
have routes but no tab. The receipt doubles as the day view: tapping a day in
the calendar opens this same screen for that date.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173, --host so your phone can reach it
```

To try it on a real phone, run `npm run dev` and open the network URL it prints.
The camera needs a secure context, so use `localhost` on desktop, or put it
behind HTTPS (or `vite preview` over a tunnel) for a phone on your network.

```bash
npm run build      # production build into dist/
npm run preview    # serve the build
npm run lint
```

## How it's put together

Local-first: everything lives on the device, there is no server and no account.

| | |
|---|---|
| UI | React 18, Vite, Tailwind |
| Type | SF Pro Rounded, falling back to Nunito |
| Motion | Framer Motion (the belt, the drop) |
| Storage | IndexedDB via `idb` |
| Stickers | `@imgly/background-removal`, in-browser |
| Offline | `vite-plugin-pwa`, installable to the home screen |
| Art | Watercolour WebP, keyed and trimmed by `npm run assets` |

```
src/
  components/     basket, conveyor belt, cash register, hand-drawn icons
  screens/        one file per screen
  lib/            sticker pipeline, storage, money, dates, categories
  store/          SavesContext — saves, the goal, and daily totals
```

### Type

SF Pro Rounded is Apple's and can't be redistributed, so `ui-rounded` picks it
up on Apple devices and everywhere else falls back to Nunito, self-hosted —
the nearest free match for its geometric shapes and rounded terminals. On a
non-Apple device you are looking at the fallback, not the intended face.

### The sticker pipeline

`src/lib/sticker.js` runs in two stages, deliberately separable:

1. **Cut out the subject** with an ML background-removal model that runs
   entirely in the browser.
2. **Draw the sticker border** — the silhouette is stamped in a ring of
   offsets, filled white, and the artwork laid on top with a shadow.

If stage 1 can't run (offline on the very first photo, or a browser without the
WASM features the model needs), stage 2 still runs on a rounded crop of the
photo, and the confirm screen says so rather than quietly handing back a square
snapshot.

The model weights (~220 MB unpacked as a package) are fetched from the vendor's
CDN on first use and then cached by the service worker, so later photos work
offline. To self-host them instead, see `.env.example`.

### Data model

One record per thing you didn't buy:

```js
{
  id, createdAt, day,          // `day` is YYYY-MM-DD in the device's timezone
  name, amountCents, category, // amounts are integer cents, never floats
  note, temptation, cutout     // 1–5 scale, and whether the ML cutout ran
}
```

Items are written the moment the sticker lands in the basket, so nothing is
lost if you walk away mid-flow. The basket is simply "today's saves" — which is
why checkout and a calendar day open the exact same receipt.

Sticker images live in a separate `media` store keyed by save id. The calendar
and goal progress sweep every record, and IndexedDB materialises whole rows:
with images inline, totalling a year of saves would mean decoding hundreds of
megabytes of PNG to add up some integers.

The goal sits in a `meta` store — a target, a deadline, and the day counting
started, so saves logged before the goal existed don't inflate it.

### Illustrations

The basket, belt, register and the decorative pieces are watercolour artwork,
not code. `npm run assets` turns the raw squares in
`src/assets/illustration/raw/` into trimmed, transparent WebP beside them.

Backgrounds are removed by flooding inwards from the border rather than by
keying the colour globally. Several pieces have light regions inside them —
the belt's top surface, the register's white body, the banknote's cream field
— that fall within any tolerance wide enough to catch the paper. A global key
punches holes through them; a flood stops at the first dark outline it meets.
It also does the right thing for the basket, whose mesh gaps *are* connected
to the outside and need to end up transparent.

That last part is why the basket needs no front/back split: contents render
*behind* the artwork and show through the mesh, with the wires crossing over
the top.

The belt is static. The artwork is one painted unit — rounded ends, five
rollers fixed in place — so there's no surface to scroll and no roller to spin.
The motion in that scene is the basket travelling across it.

### The hand-drawn look

Straight CSS borders are displaced by an SVG turbulence filter
(`src/components/InkDefs.jsx`) so edges wander like ink. It's applied to a
separate layer behind each button, never to the element holding the text —
displacing type turns it to mush.

Colours are in `tailwind.config.js`, sampled from the original illustration.

## Status

Working:

- [x] goal — target, deadline, progress, pace
- [x] calendar — month grid, each day showing what you didn't spend
- [x] camera, confirm, basket, receipt
- [x] photo → sticker, with the white border
- [x] conveyor belt slide-in and the drop animation
- [x] item details: name, price, category, note, temptation
- [x] on-device storage, offline, installable

Not done:

- [ ] Stats
- [ ] The belt doesn't move — see above. Needs the top surface as a separate
      tiling strip and one roller on its own to change that.

Currency is Singapore dollars, set in `src/lib/money.js`.
