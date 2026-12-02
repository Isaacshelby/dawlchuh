import { SUIT_SYMBOL } from '@/src/lib/game/cards';
import {
  GameState,
  PlayCardOptions,
  canCallTrump,
  getEffectiveTrick,
  getLegalCards,
  getPlayerDawl,
  getPlayerPhit,
  isVoidInLedSuit,
} from '@/src/lib/game/engine';
import { DawlPhitBox } from './DawlPhitBox';
import { PlayingCard } from './PlayingCard';
import { PlayerAvatar } from './Seat';

interface HandRailProps {
  game: GameState;
  viewerSeat: number;
  isDealing?: boolean;
  isCollecting?: boolean;
  dealt?: number;
  onPlayCard: (cardId: string, options: PlayCardOptions) => void;
}

export function HandRail({
  game,
  viewerSeat,
  isDealing = false,
  isCollecting = false,
  dealt = 52,
  onPlayCard,
}: HandRailProps) {
  const player = game.players[viewerSeat];
  const activePlayer = game.players[game.turn];
  const isMyTurn =
    !isDealing &&
    !isCollecting &&
    game.phase === 'playing' &&
    game.turn === viewerSeat;

  const shouldCallTrump = isMyTurn && canCallTrump(game, viewerSeat);

  const effectiveTrick = getEffectiveTrick(game);
  const legalIds = new Set(
    isMyTurn ? getLegalCards(game, viewerSeat).map((c) => c.id) : [],
  );
  const voidInLed = isMyTurn && isVoidInLedSuit(game, viewerSeat);

  const visibleHand = isDealing
    ? player.hand.slice(0, Math.max(0, Math.ceil((dealt - viewerSeat) / 4)))
    : player.hand;

  let hint = '';
  if (isDealing) {
    hint = 'Dealing…';
  } else if (isCollecting && game.trick.winner !== null) {
    hint = `${game.players[game.trick.winner].name} takes the trick`;
  } else if (game.phase === 'over') {
    hint = 'Deal complete';
  } else if (viewerSeat !== game.turn) {
    hint = `Waiting for ${activePlayer.name}`;
  } else if (effectiveTrick.plays.length === 0) {
    hint = 'Your lead — tap a card';
  } else if (voidInLed && effectiveTrick.ledSuit) {
    hint = `Void in ${SUIT_SYMBOL[effectiveTrick.ledSuit]} — play any card`;
  } else if (effectiveTrick.ledSuit) {
    hint = `Follow ${SUIT_SYMBOL[effectiveTrick.ledSuit]}`;
  }

  return (
    <section
      aria-label="Your hand"
      className="shrink-0 flex flex-col items-center gap-1 px-2.5 pb-[max(0.35rem,env(safe-area-inset-bottom))] pl-[max(0.6rem,env(safe-area-inset-left))] pr-[max(0.6rem,env(safe-area-inset-right))] @3xl/stage:gap-1.5 @3xl/stage:px-5 @3xl/stage:pb-2.5"
    >
      {/* Human player avatar + individual Dawl/Phit scoreboard + turn status */}
      <div className="flex flex-wrap items-center justify-center gap-2 @3xl/stage:gap-3">
        <div className="flex items-center gap-2">
          <PlayerAvatar player={player} isActive={isMyTurn} />
          <DawlPhitBox
            variant="player"
            dawl={getPlayerDawl(player)}
            phit={getPlayerPhit(player)}
          />
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[9px] font-medium tracking-wide backdrop-blur-sm @3xl/stage:text-[10.5px] ${
            isMyTurn
              ? 'theme-active-ring bg-black/80 text-white'
              : 'border-white/15 bg-black/55 text-white/70'
          }`}
        >
          {hint}
        </span>
      </div>

      {/* Horizontal overlapping card fan */}
      <div className="flex min-h-[3.85rem] w-full items-end justify-center overflow-visible pt-1 @3xl/stage:min-h-[4.8rem] @5xl/stage:min-h-[5.75rem]">
        {visibleHand.length === 0 ? (
          <span className="pb-2 text-xs uppercase tracking-[0.2em] text-white/40">
            {isDealing ? 'Preparing deal…' : 'No cards left'}
          </span>
        ) : (
          <div className="flex items-end justify-center">
            {visibleHand.map((card) => {
              const playable = isMyTurn && legalIds.has(card.id);
              return (
                <div
                  key={card.id}
                  className="-ml-[0.8rem] first:ml-0 @3xl/stage:-ml-[0.95rem] @5xl/stage:-ml-2.5 animate-card-deal"
                >
                  <PlayingCard
                    card={card}
                    size="lg"
                    interactive
                    disabled={!playable}
                    onClick={() => {
                      if (!playable) return;
                      onPlayCard(card.id, {
                        callTrump: shouldCallTrump,
                        trumpScope: 'deal',
                      });
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
