/**
 * The little pink radiating strokes the illustration puts around anything
 * worth noticing — the camera, the sticker, the register total.
 */
export default function Sparkles({
  className = '',
  color = '#E2607F',
  count = 5,
  spread = 150,
  rotate = -90,
  length = 9,
  radius = 26,
}) {
  const strokes = Array.from({ length: count }, (_, index) => {
    const step = count > 1 ? spread / (count - 1) : 0;
    const angle = ((rotate - spread / 2 + step * index) * Math.PI) / 180;
    return {
      x1: 32 + Math.cos(angle) * radius,
      y1: 32 + Math.sin(angle) * radius,
      x2: 32 + Math.cos(angle) * (radius + length),
      y2: 32 + Math.sin(angle) * (radius + length),
    };
  });

  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      {strokes.map((stroke, index) => (
        <line
          key={index}
          {...stroke}
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
