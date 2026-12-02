import { NavLink, Link } from 'react-router-dom';

export function AppHeader() {
  return (
    <header className="theme-header w-full shrink-0 bg-black/50 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-2 short-landscape:py-1 sm:gap-4 sm:px-6 sm:py-3">
        <Link
          to="/"
          className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:gap-3"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-gold/10 font-display text-xs font-semibold text-gold transition-colors group-hover:border-gold group-hover:bg-gold/15 short-landscape:h-7 short-landscape:w-7 short-landscape:text-[11px] sm:h-9 sm:w-9 sm:text-sm">
            10
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm font-semibold tracking-[0.14em] text-ivory whitespace-nowrap short-landscape:text-xs sm:text-lg">
              DAWLCHUH
            </span>
            <span className="mt-0.5 text-[7.5px] uppercase tracking-[0.22em] text-ivory/45 whitespace-nowrap short-landscape:hidden sm:text-[9px] sm:tracking-[0.24em]">
              trick taking · four players
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-2">
          <NavLink
            to="/online"
            className={({ isActive }) =>
              `inline-flex min-h-[36px] items-center rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold short-landscape:min-h-[28px] short-landscape:py-1 sm:min-h-[40px] sm:px-3.5 sm:text-[11px] sm:tracking-[0.18em] ${
                isActive
                  ? 'bg-white/[0.08] text-gold'
                  : 'text-ivory/50 hover:bg-white/5 hover:text-ivory/90'
              }`
            }
          >
            Online
          </NavLink>
          <NavLink
            to="/rules"
            className={({ isActive }) =>
              `inline-flex min-h-[36px] items-center rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold short-landscape:min-h-[28px] short-landscape:py-1 sm:min-h-[40px] sm:px-3.5 sm:text-[11px] sm:tracking-[0.18em] ${
                isActive
                  ? 'bg-white/[0.08] text-gold'
                  : 'text-ivory/50 hover:bg-white/5 hover:text-ivory/90'
              }`
            }
          >
            Rules
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
