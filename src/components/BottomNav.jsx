import { NavLink } from 'react-router-dom';
import { BasketIcon, HomeIcon, ProfileIcon, StatsIcon } from './Icons.jsx';

const TABS = [
  { to: '/', label: 'home', Icon: HomeIcon, end: true },
  { to: '/basket', label: 'basket', Icon: BasketIcon },
  { to: '/stats', label: 'stats', Icon: StatsIcon },
  { to: '/profile', label: 'profile', Icon: ProfileIcon },
];

export default function BottomNav({ basketCount = 0 }) {
  return (
    <nav
      className="relative shrink-0 border-t-2 border-pencil/15 bg-paper/90 backdrop-blur-sm"
      style={{ paddingBottom: 'var(--inset-bottom)' }}
    >
      <ul className="flex items-stretch justify-around px-2 py-2">
        {TABS.map(({ to, label, Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) =>
                [
                  'relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5',
                  'transition-colors duration-150',
                  isActive ? 'text-ink' : 'text-pencil/45',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative">
                    <Icon size={25} />
                    {label === 'basket' && basketCount > 0 && (
                      <span
                        className="absolute -right-2.5 -top-1.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-blush-deep px-1 font-hand text-[12px] leading-none text-white"
                        aria-label={`${basketCount} in basket`}
                      >
                        {basketCount > 99 ? '99+' : basketCount}
                      </span>
                    )}
                  </span>
                  <span
                    className={[
                      'font-hand text-[11px] airy',
                      isActive ? 'opacity-100' : 'opacity-0',
                    ].join(' ')}
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
