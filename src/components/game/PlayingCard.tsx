import React from 'react';
import {
  Card,
  SUIT_SYMBOL,
  formatCardLabel,
  isRedSuit,
} from '@/src/lib/game/cards';

export type CardSize = 'xs' | 'stack' | 'sm' | 'trick' | 'md' | 'lg';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: CardSize;
  interactive?: boolean;
  disabled?: boolean;
  muted?: boolean;
  selected?: boolean;
  dragY?: number;
  launching?: boolean;
  ring?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  onPointerDown?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerMove?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerUp?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}

const SIZE_CLASSES: Record<CardSize, string> = {
  xs: 'h-9 w-6 rounded-[3px] @3xl/stage:h-10 @3xl/stage:w-7 @3xl/stage:rounded-[4px]',
  stack:
    'h-[2rem] w-[1.38rem] rounded-[3px] @3xl/stage:h-[2.45rem] @3xl/stage:w-[1.7rem] @3xl/stage:rounded-[4px] @5xl/stage:h-[2.85rem] @5xl/stage:w-[2rem]',
  sm: 'h-13 w-9 rounded-[5px] @3xl/stage:h-14 @3xl/stage:w-10',
  trick:
    'h-[3.5rem] w-[2.6rem] @3xl/stage:h-[4.45rem] @3xl/stage:w-[3.3rem] @5xl/stage:h-[5.2rem] @5xl/stage:w-[3.9rem] rounded-[8px]',
  md: 'h-16 w-12 rounded-[7px]',
  lg: 'h-[4.3rem] w-[3.35rem] @3xl/stage:h-[5.25rem] @3xl/stage:w-[4.1rem] @5xl/stage:h-[6.2rem] @5xl/stage:w-[4.85rem] rounded-[9px]',
};

const CORNER_TEXT_CLASSES: Record<CardSize, string> = {
  xs: 'text-[8px] leading-[0.9] font-bold',
  stack: 'text-[7px] leading-[0.9] font-bold',
  sm: 'text-[10.5px] leading-[0.95] font-bold',
  trick:
    'text-[11px] @3xl/stage:text-[12.5px] @5xl/stage:text-[13.5px] leading-[0.92] font-extrabold',
  md: 'text-[12px] leading-[0.95] font-bold',
  lg: 'text-[12.5px] @3xl/stage:text-[14.5px] @5xl/stage:text-[16.5px] leading-[0.9] font-extrabold',
};

const PIP_TEXT_CLASSES: Record<CardSize, string> = {
  xs: 'hidden',
  stack: 'hidden',
  sm: 'hidden',
  trick: 'text-lg @3xl/stage:text-2xl @5xl/stage:text-[1.75rem] leading-none',
  md: 'text-xl leading-none',
  lg: 'text-[1.45rem] @3xl/stage:text-[1.85rem] @5xl/stage:text-[2.2rem] leading-none',
};

export function PlayingCard({
  card,
  faceDown = false,
  size = 'md',
  interactive = false,
  disabled = false,
  muted = false,
  selected = false,
  dragY,
  launching = false,
  ring = false,
  className = '',
  style,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
}: PlayingCardProps) {
  const sizeClass = SIZE_CLASSES[size];

  if (faceDown || !card) {
    return (
      <div
        style={style}
        aria-hidden="true"
        className={`relative overflow-hidden border border-black/35 bg-[#f8f6f0] p-[2px] shadow-[0_6px_14px_-5px_rgba(0,0,0,0.85)] transition-all duration-200 select-none ${sizeClass} ${className}`}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[inherit] border border-red-800/40"
          style={{
            backgroundColor: '#b91c1c',
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.13) 0px, rgba(255,255,255,0.13) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.13) 0px, rgba(255,255,255,0.13) 1px, transparent 1px, transparent 4px)',
          }}
        >
          <span className="text-[8px] text-white/70">✦</span>
        </div>
      </div>
    );
  }

  const red = isRedSuit(card.suit);
  const symbol = SUIT_SYMBOL[card.suit];
  const colorClass = red ? 'text-[#dc2626]' : 'text-[#0f172a]';
  const cornerText = CORNER_TEXT_CLASSES[size];
  const pipText = PIP_TEXT_CLASSES[size];
  const isCourt = card.rank === 'K' || card.rank === 'Q' || card.rank === 'J';
  const isDragging = typeof dragY === 'number' && !launching;

  const borderStyle =
    selected || isDragging || launching
      ? 'border-amber-400 ring-2 ring-amber-400/95 shadow-[0_0_24px_rgba(251,191,36,0.72),0_16px_26px_-8px_rgba(0,0,0,0.95)]'
      : ring
        ? 'border-amber-400 ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.65)]'
        : 'border-black/30 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.88),0_1px_2px_rgba(0,0,0,0.35)]';

  const transitionClass = isDragging
    ? 'transition-shadow duration-150'
    : 'transition-all duration-200 ease-out';

  const surfaceBg = muted ? 'bg-[#d8dee6] brightness-[0.88]' : 'bg-[#ffffff]';

  const baseClasses = `relative overflow-hidden border ${surfaceBg} ${transitionClass} select-none ${borderStyle} ${sizeClass} ${colorClass} ${className}`;

  const innerContent = (
    <>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/80" />
      <div
        className={`absolute left-1 top-1 flex flex-col items-center tracking-tight antialiased ${cornerText}`}
      >
        <span>{card.rank}</span>
        <span className="mt-0.5 text-[0.95em] leading-none">{symbol}</span>
      </div>

      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center antialiased ${pipText}`}
      >
        {isCourt && size !== 'xs' && size !== 'stack' && size !== 'sm' ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-current/25 bg-current/[0.05] px-1.5 py-0.5">
            <span className="font-display text-[0.7em] font-extrabold leading-none">
              {card.rank}
            </span>
            <span className="mt-0.5 text-[0.68em] leading-none">{symbol}</span>
          </div>
        ) : (
          <span aria-hidden="true">{symbol}</span>
        )}
      </div>

      {size !== 'xs' && (
        <div
          className={`absolute bottom-1 right-1 flex rotate-180 flex-col items-center tracking-tight antialiased ${cornerText}`}
        >
          <span>{card.rank}</span>
          <span className="mt-0.5 text-[0.95em] leading-none">{symbol}</span>
        </div>
      )}
    </>
  );

  if (interactive) {
    const computedStyle: React.CSSProperties = { ...style };
    if (launching) {
      computedStyle.transform = 'translateY(-135px) scale(0.92)';
      computedStyle.opacity = 0;
    } else if (isDragging) {
      computedStyle.transform = `translateY(-${dragY}px) scale(1.05)`;
    }

    return (
      <button
        type="button"
        style={computedStyle}
        disabled={disabled}
        aria-pressed={selected}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
        aria-label={formatCardLabel(card)}
        className={`${baseClasses} touch-none ${
          disabled
            ? 'cursor-default'
            : launching || isDragging
              ? 'cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
              : selected
                ? '-translate-y-3.5 scale-[1.04] cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
                : 'cursor-grab hover:-translate-y-1.5 hover:border-amber-300/80 hover:shadow-[0_12px_22px_-6px_rgba(0,0,0,0.92)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
        }`}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <div style={style} className={baseClasses}>
      {innerContent}
    </div>
  );
}
