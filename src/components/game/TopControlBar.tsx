import { Eye, Maximize2, Minimize2, Shuffle, Trophy, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface TopControlBarProps {
  onlineCode?: string;
  canShuffle?: boolean;
  onOpenTrophy: () => void;
  onOpenSeeCards: () => void;
  onOpenRules: () => void;
  onShuffle?: () => void;
  onExit: () => void;
}

export function TopControlBar({
  onlineCode,
  canShuffle = true,
  onOpenTrophy,
  onOpenSeeCards,
  onOpenRules,
  onShuffle,
  onExit,
}: TopControlBarProps) {
  const [isFullscreen, setIsFullscreen] = useState(
    typeof document !== 'undefined' && Boolean(document.fullscreenElement),
  );

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
        const orientation = window.screen?.orientation as
          | (ScreenOrientation & { lock?: (o: string) => Promise<void> })
          | undefined;
        orientation?.lock?.('landscape').catch(() => {});
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen denial
    }
  };

  return (
    <header className="theme-header shrink-0 bg-black/55 backdrop-blur-md">
      <div className="flex w-full items-center justify-between gap-2 px-3 py-1 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] @3xl/stage:px-4 @3xl/stage:py-1.5 @5xl/stage:px-6 @5xl/stage:py-2">
        <div className="flex items-center gap-2 @3xl/stage:gap-3">
          <button
            type="button"
            onClick={onOpenTrophy}
            title="Match Standings"
            aria-label="Match Standings"
            className="theme-accent-border flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-amber-400/15 text-amber-300 transition-colors hover:bg-amber-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:h-8 @3xl/stage:w-8 @5xl/stage:h-9 @5xl/stage:w-9"
          >
            <Trophy className="h-3.5 w-3.5 @3xl/stage:h-4 @3xl/stage:w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            <span className="theme-accent-border flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-white/[0.06] font-display text-[11px] font-bold text-amber-300 @3xl/stage:h-7 @3xl/stage:w-7 @3xl/stage:text-xs @5xl/stage:h-8 @5xl/stage:w-8 @5xl/stage:text-sm">
              10
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xs font-bold tracking-[0.14em] text-white whitespace-nowrap @3xl/stage:text-sm @5xl/stage:text-base">
                DAWLCHUH
              </span>
              <span className="mt-0.5 text-[7.5px] uppercase tracking-[0.2em] text-amber-200/55 whitespace-nowrap @5xl/stage:text-[8.5px]">
                trick taking · four players
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 @3xl/stage:gap-2">
          <Link
            to="/online"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 whitespace-nowrap transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:px-3 @3xl/stage:text-[10px]"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                onlineCode ? 'bg-emerald-400' : 'bg-amber-400/75'
              }`}
            />
            <span>{onlineCode ? `Online · ${onlineCode}` : 'Online'}</span>
          </Link>

          <button
            type="button"
            onClick={onOpenRules}
            className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 whitespace-nowrap transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:px-3 @3xl/stage:text-[10px]"
          >
            Rules
          </button>

          <button
            type="button"
            onClick={onOpenSeeCards}
            title="See Captured Cards"
            aria-label="See Captured Cards"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/20 bg-white/95 text-slate-900 shadow transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:h-8 @3xl/stage:w-8"
          >
            <Eye className="h-3.5 w-3.5 @3xl/stage:h-4 @3xl/stage:w-4" aria-hidden="true" />
          </button>

          {onShuffle && (
            <button
              type="button"
              disabled={!canShuffle}
              onClick={onShuffle}
              title="Shuffle & Redeal"
              aria-label="Shuffle and Redeal"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/20 bg-white/95 text-slate-900 shadow transition-colors hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:h-8 @3xl/stage:w-8"
            >
              <Shuffle className="h-3.5 w-3.5 @3xl/stage:h-4 @3xl/stage:w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/20 bg-white/95 text-slate-900 shadow transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 @3xl/stage:h-8 @3xl/stage:w-8"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5 @3xl/stage:h-4 @3xl/stage:w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 @3xl/stage:h-4 @3xl/stage:w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onExit}
            title="Exit Table"
            aria-label="Exit Table"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white shadow transition-colors hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 @3xl/stage:h-8 @3xl/stage:w-8"
          >
            <X className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
