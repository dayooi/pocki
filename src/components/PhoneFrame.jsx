/**
 * The app surface.
 *
 * On a phone this is simply the whole viewport. On a wider screen it becomes
 * the hand-drawn blue phone from the pocki illustration, so the desktop dev
 * view looks like the thing it is rather than a stretched mobile page.
 */
export default function PhoneFrame({ children, dark = false }) {
  return (
    <div className="flex min-h-[100dvh] w-full justify-center bg-paper md:items-center md:bg-paper-deep md:py-8">
      <div
        className={[
          'paper-grain relative flex w-full flex-col overflow-hidden',
          dark ? 'bg-[#141312]' : 'bg-paper',
          'md:h-[860px] md:w-[404px] md:rounded-[38px] md:border-[3px] md:border-ink md:shadow-lift',
        ].join(' ')}
      >
        {children}
      </div>
    </div>
  );
}
