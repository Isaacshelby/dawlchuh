import { Check, Palette } from 'lucide-react';
import { useTableTheme } from '@/src/lib/ThemeContext';
import { TABLE_THEMES, TableThemeId } from '@/src/lib/theme/themes';

function ThemeMiniPreview({ id }: { id: TableThemeId }) {
  if (id === 'violet') {
    return (
      <div className="relative h-12 w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#2d1054] via-[#1c0838] to-[#0b031a]">
        <div className="absolute inset-1.5 rounded-[45%] border border-amber-400/75 shadow-[0_0_8px_rgba(251,191,36,0.3)]" />
        <div className="relative flex h-full w-full flex-col items-center justify-center leading-none">
          <span className="text-[8px] text-amber-300">♛</span>
          <span className="-mt-0.5 text-sm text-amber-400/90">♠</span>
        </div>
      </div>
    );
  }

  if (id === 'obsidian') {
    return (
      <div className="relative h-12 w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#221c14] via-[#100d09] to-[#050403]">
        <div className="absolute inset-1.5 rounded-[45%] border border-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.35)]" />
        <div className="relative flex h-full w-full items-center justify-center">
          <span className="text-base text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]">
            ♛
          </span>
        </div>
      </div>
    );
  }

  if (id === 'neon') {
    return (
      <div className="relative h-12 w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#0d2454] via-[#071533] to-[#030714]">
        <div className="absolute inset-1.5 rounded-md border border-cyan-400/80 shadow-[0_0_10px_rgba(34,211,238,0.45)]" />
        <div className="relative flex h-full w-full items-center justify-center">
          <span className="text-base text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]">
            ♠
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="table-surface-wood relative h-12 w-full overflow-hidden rounded-lg">
      <div className="absolute inset-1.5 rounded-lg border border-amber-400/45" />
      <div className="relative flex h-full w-full items-center justify-center">
        <span className="text-sm text-amber-200/85">♦</span>
      </div>
    </div>
  );
}

export function ThemeSelector() {
  const { theme, setTheme } = useTableTheme();

  return (
    <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-gold" aria-hidden="true" />
          <span className="text-sm font-medium text-ivory">
            Theme settings
          </span>
        </div>
        <span className="text-xs text-ivory/55">
          {TABLE_THEMES.find((t) => t.id === theme)?.name}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 min-[540px]:grid-cols-4">
        {TABLE_THEMES.map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTheme(item.id)}
              className={`group relative flex min-h-[44px] flex-col rounded-xl border p-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                active
                  ? item.isNeon
                    ? 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_14px_rgba(34,211,238,0.22)]'
                    : 'border-gold bg-gold/10 shadow-[0_0_14px_rgba(245,185,60,0.18)]'
                  : 'border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]'
              }`}
            >
              <ThemeMiniPreview id={item.id} />
              <div className="mt-2 flex items-center justify-between gap-1">
                <span className="truncate text-xs font-medium text-ivory">
                  {item.name}
                </span>
                {active && (
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${
                      item.isNeon ? 'text-cyan-300' : 'text-gold'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </div>
              <span className="mt-0.5 line-clamp-1 text-[10px] text-ivory/50">
                {item.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
