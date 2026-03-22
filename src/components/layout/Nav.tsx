import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

const NAV_ITEMS = [
  { to: '/',        label: 'Home',    icon: '🏠' },
  { to: '/income',  label: 'Income',  icon: '💸' },
  { to: '/expense', label: 'Expense', icon: '🛒' },
  { to: '/summary', label: 'Summary', icon: '📊' },
  { to: '/charts',  label: 'Charts',  icon: '📈' },
  { to: '/savings', label: 'Savings', icon: '💎' },
  { to: '/history', label: 'History', icon: '📋' },
] as const;

export function Nav() {
  return (
    <nav className="sticky bottom-0 z-30 bg-bg/90 backdrop-blur-md border-t border-border safe-bottom">
      <div className="max-w-2xl mx-auto px-2 py-1">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex flex-col items-center gap-0.5 px-2 py-2 rounded-xl transition-all duration-150 min-w-[44px]',
                  isActive
                    ? 'text-savings'
                    : 'text-muted hover:text-white'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={clsx('text-xl leading-none', isActive && 'scale-110')}>
                    {item.icon}
                  </span>
                  <span className={clsx(
                    'text-[10px] font-medium leading-none',
                    isActive ? 'text-savings' : 'text-muted'
                  )}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
