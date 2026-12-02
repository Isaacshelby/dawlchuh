import {
  GameState,
  getTeamDawl,
  getTeamPhit,
} from '@/src/lib/game/engine';
import { DawlPhitBox } from './DawlPhitBox';
import { Seat } from './Seat';
import { TrickArea } from './TrickArea';

interface GameTableProps {
  game: GameState;
  viewerSeat: number;
  dealt?: number;
  disconnectedSeats?: boolean[];
}

const VISUAL_POSITIONS = ['bottom', 'right', 'top', 'left'] as const;

export function GameTable({
  game,
  viewerSeat,
  dealt = 52,
  disconnectedSeats,
}: GameTableProps) {
  const getPosition = (playerId: number) => {
    const rel = (playerId - viewerSeat + 4) % 4;
    return VISUAL_POSITIONS[rel];
  };

  const isDealing = dealt < 52;
  const trick = game.trick;

  const rightPlayer = game.players[(viewerSeat + 1) % 4];
  const topPlayer = game.players[(viewerSeat + 2) % 4];
  const leftPlayer = game.players[(viewerSeat + 3) % 4];

  const [teamA, teamB] = game.teams;
  const leadingTeamId =
    teamA.tens !== teamB.tens
      ? teamA.tens > teamB.tens
        ? 0
        : 1
      : teamA.cards !== teamB.cards
        ? teamA.cards > teamB.cards
          ? 0
          : 1
        : null;

  const getCount = (playerId: number) => {
    const p = game.players[playerId];
    return isDealing
      ? Math.max(0, Math.ceil((dealt - p.id) / 4))
      : p.handCount ?? p.hand.length;
  };

  const isTurnActive = (playerId: number) =>
    !isDealing &&
    game.phase === 'playing' &&
    !game.trick.complete &&
    game.turn === playerId;

  const teamAMembers = game.players
    .filter((p) => p.team === 0)
    .map((p) => p.name)
    .join(' · ');
  const teamBMembers = game.players
    .filter((p) => p.team === 1)
    .map((p) => p.name)
    .join(' · ');

  return (
    <div className="flex flex-1 min-h-0 flex-col justify-between px-2.5 pt-1.5 pl-[max(0.6rem,env(safe-area-inset-left))] pr-[max(0.6rem,env(safe-area-inset-right))] @3xl/stage:px-5 @3xl/stage:pt-2.5 @5xl/stage:px-7 @5xl/stage:pt-3">
      {/* Upper Band: Team A | Top Player (Bot-2) | Team B */}
      <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 @3xl/stage:gap-4">
        <div className="flex justify-start">
          <DawlPhitBox
            variant="team"
            teamName="TEAM A"
            teamColor="gold"
            members={teamAMembers}
            dawl={getTeamDawl(teamA)}
            phit={getTeamPhit(teamA)}
            isLeading={leadingTeamId === 0}
            className="w-full max-w-[11rem] @3xl/stage:max-w-[13.5rem] @5xl/stage:max-w-[15rem]"
          />
        </div>

        <div className="flex justify-center">
          <Seat
            player={topPlayer}
            position="top"
            isActive={isTurnActive(topPlayer.id)}
            cardCount={getCount(topPlayer.id)}
            disconnected={disconnectedSeats?.[topPlayer.id]}
          />
        </div>

        <div className="flex justify-end">
          <DawlPhitBox
            variant="team"
            teamName="TEAM B"
            teamColor="red"
            members={teamBMembers}
            dawl={getTeamDawl(teamB)}
            phit={getTeamPhit(teamB)}
            isLeading={leadingTeamId === 1}
            className="w-full max-w-[11rem] @3xl/stage:max-w-[13.5rem] @5xl/stage:max-w-[15rem]"
          />
        </div>
      </div>

      {/* Middle Band: Left Player (Bot-3) | Center Trick Area | Right Player (Bot-1) */}
      <div className="relative flex flex-1 min-h-0 items-center justify-between gap-2 @3xl/stage:gap-4">
        <div className="z-10 shrink-0">
          <Seat
            player={leftPlayer}
            position="left"
            isActive={isTurnActive(leftPlayer.id)}
            cardCount={getCount(leftPlayer.id)}
            disconnected={disconnectedSeats?.[leftPlayer.id]}
          />
        </div>

        <div className="relative flex-1 min-h-0 h-full min-w-[10rem]">
          {trick.complete && trick.winner !== null && (
            <div className="pointer-events-none absolute inset-x-0 top-0.5 z-30 flex items-center justify-center">
              <span className="rounded-full border border-amber-400/70 bg-amber-400/20 px-2.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-amber-300 backdrop-blur-sm @3xl/stage:text-[10px]">
                {game.players[trick.winner].name} takes it
              </span>
            </div>
          )}

          <TrickArea
            trick={game.trick}
            trickNumber={game.trickNumber}
            getPosition={getPosition}
          />
        </div>

        <div className="z-10 shrink-0">
          <Seat
            player={rightPlayer}
            position="right"
            isActive={isTurnActive(rightPlayer.id)}
            cardCount={getCount(rightPlayer.id)}
            disconnected={disconnectedSeats?.[rightPlayer.id]}
          />
        </div>
      </div>
    </div>
  );
}
