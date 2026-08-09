/**
 * Hand-drawn icon set. Every path is stroked with round caps and joins, and
 * the geometry is intentionally a touch off-square so nothing looks
 * machine-ruled next to the handwriting.
 */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ children, size = 24, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function HomeIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M3.4 10.6 12 3.8l8.6 6.9" />
      <path {...base} d="M5.5 9.7v9.4c0 .6.4 1 1 1h11c.6 0 1-.5 1-1V9.6" />
      <path {...base} d="M9.7 20.1v-5.4c0-.5.4-.9.9-.9h2.7c.5 0 .9.4.9.9v5.4" />
    </Svg>
  );
}

export function BasketIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M3.1 8.7h17.8l-1.6 9.5c-.1.7-.7 1.2-1.4 1.2H6.2c-.7 0-1.3-.5-1.4-1.2z" />
      <path {...base} d="M8.3 8.5 10.1 4" />
      <path {...base} d="M15.8 8.5 13.9 4" />
      <path {...base} d="M9.4 12.1v4" />
      <path {...base} d="M14.7 12.1v4" />
    </Svg>
  );
}

export function StatsIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M4 20.1h16.2" />
      <path {...base} d="M6.9 20V13" />
      <path {...base} d="M11.9 20.1V7.4" />
      <path {...base} d="M17 20V10.6" />
    </Svg>
  );
}

export function ProfileIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M12 11.6a3.8 3.8 0 1 0-.1-7.6 3.8 3.8 0 0 0 .1 7.6Z" />
      <path {...base} d="M4.6 20.2c.5-3.9 3.7-5.9 7.4-5.9s6.9 2 7.4 5.9" />
    </Svg>
  );
}

export function CameraIcon({ size = 24, ...rest }) {
  return (
    <Svg size={size} {...rest}>
      <path
        {...base}
        d="M3.4 8.6c0-.7.6-1.3 1.3-1.3h2.6l1.4-2.1c.2-.3.5-.5.9-.5h4.9c.4 0 .7.2.9.5l1.4 2.1h2.5c.7 0 1.3.6 1.3 1.3v9.2c0 .7-.6 1.3-1.3 1.3H4.7c-.7 0-1.3-.6-1.3-1.3z"
      />
      <path {...base} d="M12 16.4a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
    </Svg>
  );
}

export function LibraryIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M7.3 3.9h12.1c.6 0 1.1.5 1.1 1.1v10.4" />
      <path {...base} d="M4.4 7.6h11.9c.6 0 1.1.5 1.1 1.1v10.4c0 .6-.5 1.1-1.1 1.1H4.4c-.6 0-1.1-.5-1.1-1.1V8.7c0-.6.5-1.1 1.1-1.1Z" />
      <path {...base} d="m3.5 17.3 3.6-3.4 3.2 2.8 2.6-2.2 4.4 3.8" />
    </Svg>
  );
}

export function CloseIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M5.9 5.6 18.2 18.3" />
      <path {...base} d="M18.2 5.7 5.8 18.2" />
    </Svg>
  );
}

export function FlashIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M13.4 2.6 5.2 13.4h5.6l-.9 8 8.4-11h-5.8z" />
    </Svg>
  );
}

export function BackIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M15.1 4.5 7.7 12l7.5 7.5" />
    </Svg>
  );
}

export function RetakeIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path {...base} d="M20.3 3.9v4.5h-4.5" />
    </Svg>
  );
}

export function TrashIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M4.6 6.6h14.8" />
      <path {...base} d="M9.4 6.4V4.7c0-.5.4-.9.9-.9h3.4c.5 0 .9.4.9.9v1.7" />
      <path {...base} d="M6.6 6.7 7.7 19c.1.6.6 1.1 1.2 1.1h6.2c.6 0 1.1-.5 1.2-1.1l1.1-12.3" />
    </Svg>
  );
}

export function CalendarIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M5.1 5.4h13.8c.7 0 1.2.6 1.2 1.2v12.1c0 .7-.5 1.2-1.2 1.2H5.1c-.7 0-1.2-.5-1.2-1.2V6.6c0-.6.5-1.2 1.2-1.2Z" />
      <path {...base} d="M3.9 9.8h16.1" />
      <path {...base} d="M8.2 3.8v3.1" />
      <path {...base} d="M15.9 3.9V7" />
    </Svg>
  );
}

export function GoalIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M12 20.4a8.4 8.4 0 1 0-.1-16.8 8.4 8.4 0 0 0 .1 16.8Z" />
      <path {...base} d="M12 16.3a4.3 4.3 0 1 0-.1-8.6 4.3 4.3 0 0 0 .1 8.6Z" />
      <path {...base} d="M12.1 12.9a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z" />
    </Svg>
  );
}

export function PlusIcon(props) {
  return (
    <Svg {...props}>
      <path {...base} d="M12 5.1v13.8" />
      <path {...base} d="M5.2 12h13.6" />
    </Svg>
  );
}
