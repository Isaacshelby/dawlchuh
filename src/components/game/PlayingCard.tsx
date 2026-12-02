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
  ring?: boolean;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

const SIZE_CLASSES: Record<CardSize, string> = {
  xs: 'h-9 w-6 rounded-[3px] @3xl/stage:h-10 @3xl/stage:w-7 @3xl/stage:rounded-[4px]',
  stack:
    'h-[2rem] w-[1.38rem] rounded-[3px] @3xl/stage:h-[2.45rem] @3xl/stage:w-[1.7rem] @3xl/stage:rounded-[4px] @5xl/stage:h-[2.85rem] @5xl/stage:w-[2rem]',
  sm: 'h-13 w-9 rounded-[5px] @3xl/stage:h-14 @3xl/stage:w-10',
  trick:
    'h-[3.3rem] w-[2.3rem] @3xl/stage:h-[4.25rem] @3xl/stage:w-[3rem] @5xl/stage:h-[5rem] @5xl/stage:w-[3.55rem] rounded-[7px]',
  md: 'h-16 w-11 rounded-[6px]',
  lg: 'h-[3.55rem] w-[2.5rem] @3xl/stage:h-[4.45rem] @3xl/stage:w-[3.1rem] @5xl/stage:h-[5.4rem] @5xl/stage:w-[3.75rem] rounded-[7px]',
};

const CORNER_TEXT_CLASSES: Record<CardSize, string> = {
  xs: 'text-[7.5px] leading-[0.9]',
  stack: 'text-[7px] leading-[0.9]',
  sm: 'text-[10px] leading-[0.95]',
  trick: 'text-[10px] @3xl/stage:text-[11.5px] @5xl/stage:text-[12.5px] leading-[0.95]',
  md: 'text-[11px] leading-[0.95]',
  lg: 'text-[10.5px] @3xl/stage:text-[12px] @5xl/stage:text-[13.5px] leading-[0.95]',
};

const PIP_TEXT_CLASSES: Record<CardSize, string> = {
  xs: 'hidden',
  stack: 'hidden',
  sm: 'hidden',
  trick: 'text-base @3xl/stage:text-xl @5xl/stage:text-2xl',
  md: 'text-lg',
  lg: 'text-lg @3xl/stage:text-2xl @5xl/stage:text-[1.75rem]',
};

export function PlayingCard({
  card,
  faceDown = false,
  size = 'md',
  interactive = false,
  disabled = false,
  ring = false,
  className = '',
  style,
  onClick,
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
  const colorClass = red ? 'text-suit-red' : 'text-suit-ink';
  const cornerText = CORNER_TEXT_CLASSES[size];
  const pipText = PIP_TEXT_CLASSES[size];
  const isCourt = card.rank === 'K' || card.rank === 'Q' || card.rank === 'J';

  const baseClasses = `relative overflow-hidden border bg-[#fcfbf7] shadow-[0_8px_16px_-6px_rgba(0,0,0,0.88),0_1px_2px_rgba(0,0,0,0.35)] transition-all duration-200 select-none ${
    ring
      ? 'border-amber-400 ring-2 ring-amber-400 shadow-[0_0_24px_rgba(251,191,36,0.65)]'
      : 'border-black/25'
  } ${sizeClass} ${colorClass} ${className}`;

  const innerContent = (
    <>
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-white/75" />
      <div
        className={`absolute left-1 top-1 flex flex-col items-center font-bold tracking-tight ${cornerText}`}
      >
        <span>{card.rank}</span>
        <span className="-mt-0.5 text-[0.9em]">{symbol}</span>
      </div>

      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center ${pipText}`}
      >
        {isCourt && size !== 'xs' && size !== 'stack' && size !== 'sm' ? (
          <div className="flex flex-col items-center justify-center rounded border border-current/20 bg-current/[0.04] px-1.5 py-0.5">
            <span className="font-display text-[0.72em] font-bold leading-none">
              {card.rank}
            </span>
            <span className="text-[0.65em] leading-none">{symbol}</span>
          </div>
        ) : (
          <span aria-hidden="true">{symbol}</span>
        )}
      </div>

      {size !== 'xs' && (
        <div
          className={`absolute bottom-1 right-1 flex rotate-180 flex-col items-center font-bold tracking-tight ${cornerText}`}
        >
          <span>{card.rank}</span>
          <span className="-mt-0.5 text-[0.9em]">{symbol}</span>
        </div>
      )}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        style={style}
        disabled={disabled}
        onClick={onClick}
        aria-label={formatCardLabel(card)}
        className={`${baseClasses} ${
          disabled
            ? 'opacity-45 saturate-75 cursor-not-allowed'
            : 'cursor-pointer hover:-translate-y-2.5 hover:shadow-[0_16px_26px_-8px_rgba(0,0,0,0.95)] active:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400'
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
