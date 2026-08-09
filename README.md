# pocki

Track the money you *didn't* spend.

You walk past the matcha latte. You don't buy it. pocki takes a photo, turns it
into a sticker, drops it into a basket on a conveyor belt, and rings it up at a
cashier so you can see what walking away was worth today.

## The flow

```
home  →  camera  →  confirm  →  basket  →  receipt
 │         │          │           │           │
 what      take       photo       sticker     today's total,
 did you   the        becomes     drops in    itemised, with
 not buy?  photo      a sticker   on the      every sticker
                                  belt
```

The receipt is also the day view: tapping a day in the calendar (next pass)
opens this same screen for that date.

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
| Motion | Framer Motion (the belt, the drop) |
| Storage | IndexedDB via `idb` |
| Stickers | `@imgly/background-removal`, in-browser |
| Offline | `vite-plugin-pwa`, installable to the home screen |

```
src/
  components/     basket, conveyor belt, cash register, hand-drawn icons
  screens/        one file per screen in the flow
  lib/            sticker pipeline, storage, money, dates, categories
  store/          SavesContext — the basket and everything in it
```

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
  note, temptation,            // 1–5, "barely tempted" → "nearly bought it"
  sticker, thumb, cutout       // Blobs, plus whether the ML cutout ran
}
```

Items are written the moment the sticker lands in the basket, so nothing is
lost if you walk away mid-flow. The basket is simply "today's saves" — which is
why checkout and a calendar day open the exact same receipt.

### The hand-drawn look

Straight CSS borders are displaced by an SVG turbulence filter
(`src/components/InkDefs.jsx`) so edges wander like ink. It's applied to a
separate layer behind each button, never to the element holding the text —
displacing type turns it to mush.

Type is Caveat for display and numbers, Patrick Hand for everything else, both
self-hosted. Colours are in `tailwind.config.js`, sampled from the original
illustration.

## Status

Built so far — the capture flow, end to end:

- [x] home, camera, confirm, basket, receipt
- [x] photo → sticker, with the white border
- [x] conveyor belt slide-in and the drop animation
- [x] item details: name, price, category, note, temptation
- [x] on-device storage, offline, installable

Next:

- [ ] calendar, with each day showing what you saved
- [ ] goals — a target amount and a date to hit it by
- [ ] stats
- [ ] profile and settings

Currency is Singapore dollars, set in `src/lib/money.js`.
