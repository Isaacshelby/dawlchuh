import { useEffect, useState } from 'react';
import { TrickState } from '@/src/lib/game/engine';
import { PlayingCard } from './PlayingCard';
import { VisualPosition } from './Seat';

interface TrickAreaProps {
  trick: TrickState;
  trickNumber: number;
  getPosition: (playerId: number) => VisualPosition;
}

const SLOT_COORDS: Record<VisualPosition, { x: number; y: number }> = {
  bottom: { x: 50, y: 66 },
  right: { x: 64, y: 50 },
  top: { x: 50, y: 34 },
  left: { x: 36, y: 50 },
};

const CATCHER_COORDS: Record<VisualPosition, { x: number; y: number }> = {
  bottom: { x: 50, y: 110 },
  right: { x: 108, y: 50 },
  top: { x: 50, y: -12 },
  left: { x: -8, y: 50 },
};

const STACK_OFFSETS: Array<{ x: number; y: number }> = [
  { x: -1.5, y: 1.1 },
  { x: 1.3, y: -1.3 },
  { x: -0.9, y: 1.4 },
  { x: 1.6, y: -0.9 },
];

export function TrickArea({ trick, trickNumber, getPosition }: TrickAreaProps) {
  const [gathering, setGathering] = useState(false);
  const [cleared, setCleared] = useState(false);

  const trickKey = `${trickNumber}-${trick.complete ? 'done' : 'open'}-${trick.winner ?? 'x'}`;

  useEffect(() => {
    setGathering(false);
    setCleared(false);

    if (!trick.complete) {
      return;
    }

    const gatherTimer = setTimeout(() => {
      setGathering(true);
    }, 440);

    const clearTimer = setTimeout(() => {
      setCleared(true);
    }, 1220);

    return () => {
      clearTimeout(gatherTimer);
      clearTimeout(clearTimer);
    };
  }, [trickKey, trick.complete]);

  if (cleared || trick.plays.length === 0) {
    return <div className="pointer-events-none absolute inset-0 z-20" />;
  }

  const winnerPos =
    trick.complete && trick.winner !== null ? getPosition(trick.winner) : null;
  const catcherCoord = winnerPos ? CATCHER_COORDS[winnerPos] : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {trick.plays.map((play, idx) => {
        const pos = getPosition(play.playerId);
        const baseCoord = SLOT_COORDS[pos];
        const offset = STACK_OFFSETS[idx % STACK_OFFSETS.length];
        const target =
          gathering && catcherCoord
            ? {
                x: catcherCoord.x + offset.x,
                y: catcherCoord.y + offset.y,
              }
            : baseCoord;

        const isWinnerCard = trick.complete && trick.winner === play.playerId;
        const isMainPlay = pos === 'bottom';

        const outerStyle: React.CSSProperties = {
          left: `${target.x}%`,
          top: `${target.y}%`,
          transform: gathering
            ? 'translate(-50%, -50%) scale(0.4)'
            : 'translate(-50%, -50%) scale(1)',
          opacity: gathering ? 0 : 1,
          transitionProperty: 'left, top, transform, opacity',
          transitionDuration: '620ms, 620ms, 620ms, 200ms',
          transitionTimingFunction:
            'cubic-bezier(0.22, 0.9, 0.3, 1), cubic-bezier(0.22, 0.9, 0.3, 1), cubic-bezier(0.22, 0.9, 0.3, 1), ease-out',
          transitionDelay: gathering
            ? `${idx * 45}ms, ${idx * 45}ms, ${idx * 45}ms, ${idx * 45 + 380}ms`
            : '0ms',
        };

        const enterStyle = {
          '--enter-y': isMainPlay ? '240%' : '45%',
          '--enter-duration': isMainPlay ? '420ms' : '300ms',
        } as React.CSSProperties;

        return (
          <div
            key={`${trickNumber}-${play.card.id}`}
            style={outerStyle}
            className="absolute"
          >
            <div style={enterStyle} className="animate-card-in">
              <PlayingCard
                card={play.card}
                size="trick"
                ring={isWinnerCard}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
