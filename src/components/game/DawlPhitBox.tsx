import React from 'react';

interface DawlPhitBoxProps {
  dawl: number;
  phit: number;
  variant: 'team' | 'player';
  teamName?: string;
  teamColor?: 'gold' | 'red';
  members?: string;
  isLeading?: boolean;
  className?: string;
}

function MiniCardBadge({
  label,
  tone,
  small = false,
}: {
  label: string;
  tone: 'gold' | 'blue';
  small?: boolean;
}) {
  const palette =
    tone === 'gold'
      ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-[#1d1204] border-amber-200/80'
      : 'bg-gradient-to-b from-sky-300 via-sky-400 to-blue-500 text-[#061829] border-sky-200/80';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-[3px] border font-bold leading-none shadow-sm ${palette} ${
        small
          ? 'h-5 w-3.5 text-[8.5px] @3xl/stage:h-5.5 @3xl/stage:w-4 @3xl/stage:text-[9px]'
          : 'h-5.5 w-4 text-[9px] @3xl/stage:h-6.5 @3xl/stage:w-4.5 @3xl/stage:text-[10px]'
      }`}
    >
      {label}
    </span>
  );
}

export function DawlPhitBox({
  dawl,
  phit,
  variant,
  teamName,
  teamColor = 'gold',
  members,
  isLeading = false,
  className = '',
}: DawlPhitBoxProps) {
  if (variant === 'team') {
    const dotClass = teamColor === 'gold' ? 'bg-amber-400' : 'bg-red-500';
    return (
      <div
        className={`gold-panel rounded-xl px-2.5 py-1 @3xl/stage:rounded-2xl @3xl/stage:px-3.5 @3xl/stage:py-1.5 @5xl/stage:px-4 @5xl/stage:py-2 ${
          isLeading ? 'theme-active-ring' : ''
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white @3xl/stage:text-[11px] @5xl/stage:text-xs">
              {teamName}
            </span>
          </div>
          {members && (
            <span className="max-w-[6.5rem] truncate text-[8.5px] text-white/55 @3xl/stage:max-w-[8.5rem] @3xl/stage:text-[9.5px]">
              {members}
            </span>
          )}
        </div>

        <div className="mt-0.5 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 @3xl/stage:mt-1 @3xl/stage:gap-2.5">
          <div className="flex items-center justify-center gap-1.5 @3xl/stage:gap-2">
            <MiniCardBadge label="10" tone="gold" />
            <div className="flex flex-col items-center leading-none">
              <span className="text-sm font-bold tabular-nums text-amber-400 @3xl/stage:text-lg @5xl/stage:text-xl">
                {dawl}
              </span>
              <span className="mt-0.5 text-[8px] font-semibold tracking-wide text-white/90 @3xl/stage:text-[9.5px]">
                Dawl
              </span>
            </div>
          </div>

          <div className="theme-divider h-6 w-px @3xl/stage:h-7" />

          <div className="flex items-center justify-center gap-1.5 @3xl/stage:gap-2">
            <MiniCardBadge label="A" tone="blue" />
            <div className="flex flex-col items-center leading-none">
              <span className="text-sm font-bold tabular-nums text-sky-400 @3xl/stage:text-lg @5xl/stage:text-xl">
                {phit}
              </span>
              <span className="mt-0.5 text-[8px] font-semibold tracking-wide text-white/90 @3xl/stage:text-[9.5px]">
                Phit
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`gold-panel inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 @3xl/stage:gap-2.5 @3xl/stage:px-3 @3xl/stage:py-1 ${className}`}
    >
      <div className="flex items-center gap-1 @3xl/stage:gap-1.5">
        <MiniCardBadge label="10" tone="gold" small />
        <div className="flex flex-col items-center leading-none">
          <span className="text-[11px] font-bold tabular-nums text-amber-400 @3xl/stage:text-sm">
            {dawl}
          </span>
          <span className="text-[7px] font-medium text-white/90 @3xl/stage:text-[8px]">
            Dawl
          </span>
        </div>
      </div>

      <div className="theme-divider h-4 w-px @3xl/stage:h-5" />

      <div className="flex items-center gap-1 @3xl/stage:gap-1.5">
        <MiniCardBadge label="A" tone="blue" small />
        <div className="flex flex-col items-center leading-none">
          <span className="text-[11px] font-bold tabular-nums text-sky-400 @3xl/stage:text-sm">
            {phit}
          </span>
          <span className="text-[7px] font-medium text-white/90 @3xl/stage:text-[8px]">
            Phit
          </span>
        </div>
      </div>
    </div>
  );
}
