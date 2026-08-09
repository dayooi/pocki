/**
 * Shared SVG filter definitions, mounted once at the app root.
 *
 * `pocki-wobble` is what makes straight CSS borders read as ink drawn by
 * hand: fractal noise displaces the painted edge by a couple of pixels, with
 * a low baseFrequency so the wander is slow and organic rather than fuzzy.
 * The soft variant is for elements that contain text, where a large
 * displacement would smear the letterforms.
 */
export default function InkDefs() {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
      <defs>
        <filter id="pocki-wobble">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.022"
            numOctaves="3"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="3.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>

        <filter id="pocki-wobble-soft">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018"
            numOctaves="2"
            seed="3"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
