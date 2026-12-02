import { Bot, User } from 'lucide-react';
import {
  PlayerState,
  getPlayerDawl,
  getPlayerPhit,
} from '@/src/lib/game/engine';
import { CardStack } from './CardStack';
import { DawlPhitBox } from './DawlPhitBox';

export type VisualPosition = 'bottom' | 'right' | 'top' | 'left';

interface SeatProps {
  player: PlayerState;
  position: VisualPosition;
  isActive: boolean;
  cardCount: number;
  disconnected?: boolean;
}

export function PlayerAvatar({
  player,
  isActive,
  disconnected = false,
}: {
  player: PlayerState;
  isActive: boolean;
  disconnected?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-200 @3xl/stage:h-10 @3xl/stage:w-10 @5xl/stage:h-11 @5xl/stage:w-11 ${
          isActive
            ? 'theme-active-ring bg-gradient-to-b from-sky-50 to-sky-200'
            : 'border-white/85 bg-gradient-to-b from-slate-50 to-slate-200'
        }`}
      >
        {player.isBot ? (
          <Bot
            className="h-4 w-4 text-slate-800 @3xl/stage:h-5 @3xl/stage:w-5 @5xl/stage:h-6 @5xl/stage:w-6"
            aria-hidden="true"
          />
        ) : (
          <User
            className="h-4 w-4 text-sky-700 @3xl/stage:h-5 @3xl/stage:w-5 @5xl/stage:h-6 @5xl/stage:w-6"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="theme-accent-border -mt-1.5 flex items-center gap-1 rounded-full border bg-black/90 px-2 py-0.5 shadow-md">
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
            player.team === 0 ? 'bg-amber-400' : 'bg-red-500'
          }`}
        />
        <span className="max-w-[4.5rem] truncate text-[9px] font-semibold text-white @3xl/stage:max-w-[6rem] @3xl/stage:text-[10px]">
          {player.name}
        </span>
        {disconnected && (
          <span className="text-[7.5px] uppercase text-red-400">away</span>
        )}
      </div>
    </div>
  );
}

export function Seat({
  player,
  position,
  isActive,
  cardCount,
  disconnected = false,
}: SeatProps) {
  const dawl = getPlayerDawl(player);
  const phit = getPlayerPhit(player);

  if (position === 'top') {
    return (
      <div className="flex flex-col items-center gap-1 select-none">
        <div className="relative flex flex-col items-center">
          {cardCount > 0 && (
            <div className="-mb-4 opacity-95 @3xl/stage:-mb-5">
              <CardStack count={cardCount} orientation="horizontal" />
            </div>
          )}
          <div className="relative z-10">
            <PlayerAvatar
              player={player}
              isActive={isActive}
              disconnected={disconnected}
            />
          </div>
        </div>

        <DawlPhitBox variant="player" dawl={dawl} phit={phit} />
      </div>
    );
  }

  if (position === 'left') {
    return (
      <div className="flex flex-col items-center gap-1 select-none">
        <div className="relative flex items-center">
          <div className="relative z-10">
            <PlayerAvatar
              player={player}
              isActive={isActive}
              disconnected={disconnected}
            />
          </div>
          {cardCount > 0 && (
            <div className="-ml-2.5 @3xl/stage:-ml-3">
              <CardStack count={cardCount} orientation="vertical" />
            </div>
          )}
        </div>

        <DawlPhitBox variant="player" dawl={dawl} phit={phit} />
      </div>
    );
  }

  if (position === 'right') {
    return (
      <div className="flex flex-col items-center gap-1 select-none">
        <div className="relative flex items-center">
          {cardCount > 0 && (
            <div className="-mr-2.5 @3xl/stage:-mr-3">
              <CardStack count={cardCount} orientation="vertical" />
            </div>
          )}
          <div className="relative z-10">
            <PlayerAvatar
              player={player}
              isActive={isActive}
              disconnected={disconnected}
            />
          </div>
        </div>

        <DawlPhitBox variant="player" dawl={dawl} phit={phit} />
      </div>
    );
  }

  return null;
}
