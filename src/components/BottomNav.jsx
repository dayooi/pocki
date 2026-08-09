import { NavLink, useNavigate } from 'react-router-dom';
import { CalendarIcon, CameraIcon, GoalIcon } from './Icons.jsx';
import Sparkles from './Sparkles.jsx';

/**
 * Three destinations: goal on the left, calendar on the right, and capture
 * raised in the middle. The camera isn't a tab — it's the one thing the app
 * exists to do, so it sits proud of the bar rather than sharing its row.
 */
export default function BottomNav({ basketCount = 0 }) {
  const navigate = useNavigate();

  return (
    <nav
      className="relative shrink-0 border-t-2 border-pencil/15 bg-paper/90 backdrop-blur-sm"
      // A floor under the safe-area inset, so the raised camera button never
      // sits flush against the bottom of a device that reports none.
      style={{ paddingBottom: 'calc(var(--inset-bottom) + 0.5rem)' }}
    >
      <div className="flex items-end justify-between px-8 pb-1 pt-2">
        <Tab to="/" label="goal" Icon={GoalIcon} />

        <div className="relative -mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={() => navigate('/camera')}
            aria-label="Add a save"
            className="relative flex h-[62px] w-[62px] items-center justify-center transition-transform duration-150 active:scale-90"
          >
            <Sparkles
              className="pointer-events-none absolute -top-3 left-1/2 h-12 w-12 -translate-x-1/2"
              count={4}
              spread={110}
              rotate={-90}
              radius={20}
              length={7}
            />
            <span className="wobble absolute inset-0 rounded-[24px] bg-blush shadow-lift" />
            <span className="relative text-pencil">
              <CameraIcon size={32} />
            </span>

            {basketCount > 0 && (
              <span
                className="absolute -right-1 -top-1 flex h-[21px] min-w-[21px] items-center justify-center rounded-full bg-blush-deep px-1 font-rounded text-[12px] font-semibold leading-none text-white"
                aria-label={`${basketCount} in today's basket`}
              >
                {basketCount > 99 ? '99+' : basketCount}
              </span>
            )}
          </button>
        </div>

        <Tab to="/calendar" label="calendar" Icon={CalendarIcon} />
      </div>
    </nav>
  );
}

function Tab({ to, label, Icon }) {
  return (
    <NavLink
      to={to}
      end
      aria-label={label}
      className={({ isActive }) =>
        [
          'flex w-[74px] flex-col items-center gap-0.5 rounded-2xl py-1',
          'transition-colors duration-150',
          isActive ? 'text-ink' : 'text-pencil/45',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={25} />
          <span
            className={[
              'font-rounded text-[11px] font-medium airy',
              isActive ? 'opacity-100' : 'opacity-0',
            ].join(' ')}
          >
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}
