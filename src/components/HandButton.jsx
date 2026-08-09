const VARIANTS = {
  blush: 'bg-blush text-pencil border-blush-deep/45',
  ink: 'bg-ink text-paper border-ink',
  paper: 'bg-paper text-pencil border-pencil/35',
  ghost: 'bg-transparent text-pencil/70 border-transparent',
};

/**
 * The pink pill from the illustration. The wobble filter is applied to a
 * separate absolutely-positioned layer rather than the button itself, because
 * displacing the button would also displace its label into mush.
 */
export default function HandButton({
  children,
  variant = 'blush',
  size = 'md',
  className = '',
  ...rest
}) {
  const sizing =
    size === 'lg' ? 'px-9 py-3.5 text-2xl' : 'px-6 py-2.5 text-xl';

  return (
    <button
      type="button"
      className={[
        'relative isolate inline-flex items-center justify-center gap-2',
        'font-rounded airy transition-transform duration-150',
        'active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100',
        sizing,
        className,
      ].join(' ')}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={[
          'wobble absolute inset-0 -z-10 rounded-[22px] border-2',
          VARIANTS[variant] ?? VARIANTS.blush,
        ].join(' ')}
      />
      {children}
    </button>
  );
}
