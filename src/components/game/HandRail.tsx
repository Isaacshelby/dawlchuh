import React, { useEffect, useMemo, useRef, useState } from 'react';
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

function computeHandLayout(containerWidth: number, cardCount: number) {
  const usableWidth = Math.max(300, containerWidth - 16);

  // Approximately 30–35% wider than original cards (54 / 66 / 78px vs 40 / 50 / 60px)
  const targetW =
    usableWidth < 680 ? 54 : usableWidth < 920 ? 66 : 78;

  if (cardCount <= 1) {
    return {
      cardW: targetW,
      cardH: Math.round(targetW * 1.28),
      gapPx: 0,
    };
  }

  // Always keep a slight overlap between adjacent cards (zero positive gap)
  const baseOverlap = -Math.round(targetW * 0.14); // ~ -8px to -11px
  const widthWithBaseOverlap =
    cardCount * targetW + (cardCount - 1) * baseOverlap;

  if (widthWithBaseOverlap <= usableWidth) {
    return {
      cardW: targetW,
      cardH: Math.round(targetW * 1.28),
      gapPx: baseOverlap,
    };
  }

  // Tighten overlap gently on 12–13 card hands while keeping >= 74% of every card exposed
  const maxStep = Math.floor((usableWidth - targetW) / (cardCount - 1));
  if (maxStep >= Math.round(targetW * 0.74)) {
    return {
      cardW: targetW,
      cardH: Math.round(targetW * 1.28),
      gapPx: Math.min(-4, maxStep - targetW),
    };
  }

  // Gentle proportional width scaling on ultra-narrow viewports so zero cards overflow or clip
  const fittedW = Math.max(
    46,
    Math.floor(usableWidth / (1 + (cardCount - 1) * 0.78)),
  );
  const fittedStep = Math.floor((usableWidth - fittedW) / (cardCount - 1));
  return {
    cardW: fittedW,
    cardH: Math.round(fittedW * 1.28),
    gapPx: Math.min(-4, fittedStep - fittedW),
  };
}

interface ActiveDrag {
  cardId: string;
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  isRotated: boolean;
  liftPx: number;
}

export function HandRail({
  game,
  viewerSeat,
  isDealing = false,
  isCollecting = false,
  dealt = 52,
  onPlayCard,
}: HandRailProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const launchTimerRef = useRef<number | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined'
      ? Math.max(window.innerWidth, window.innerHeight)
      : 760,
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);
  const [launchingCardId, setLaunchingCardId] = useState<string | null>(null);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };
    updateWidth();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  const player = game.players[viewerSeat];
  const activePlayer = game.players[game.turn];
  const isMyTurn =
    !isDealing &&
    !isCollecting &&
    game.phase === 'playing' &&
    game.turn === viewerSeat;

  const shouldCallTrump = isMyTurn && canCallTrump(game, viewerSeat);

  const effectiveTrick = getEffectiveTrick(game);
  const legalIds = useMemo(
    () =>
      new Set(isMyTurn ? getLegalCards(game, viewerSeat).map((c) => c.id) : []),
    [isMyTurn, game, viewerSeat],
  );
  const voidInLed = isMyTurn && isVoidInLedSuit(game, viewerSeat);

  const visibleHand = isDealing
    ? player.hand.slice(0, Math.max(0, Math.ceil((dealt - viewerSeat) / 4)))
    : player.hand;

  useEffect(() => {
    if (!isMyTurn) {
      setSelectedCardId(null);
      setActiveDrag(null);
      setLaunchingCardId(null);
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
        launchTimerRef.current = null;
      }
      return;
    }
    if (selectedCardId && !legalIds.has(selectedCardId)) {
      setSelectedCardId(null);
    }
  }, [isMyTurn, legalIds, selectedCardId, game.trickNumber, viewerSeat]);

  const selectedCard =
    selectedCardId !== null
      ? visibleHand.find((c) => c.id === selectedCardId) ?? null
      : null;

  const { cardW, cardH, gapPx } = useMemo(
    () => computeHandLayout(containerWidth, visibleHand.length),
    [containerWidth, visibleHand.length],
  );

  const launchPlay = (cardId: string) => {
    if (launchingCardId) return;
    setSelectedCardId(null);
    setActiveDrag(null);
    setLaunchingCardId(cardId);

    if (launchTimerRef.current !== null) {
      window.clearTimeout(launchTimerRef.current);
    }
    launchTimerRef.current = window.setTimeout(() => {
      launchTimerRef.current = null;
      setLaunchingCardId(null);
      onPlayCard(cardId, {
        callTrump: shouldCallTrump,
        trumpScope: 'deal',
      });
    }, 165);
  };

  let hint = '';
  if (isDealing) {
    hint = 'Dealing…';
  } else if (isCollecting && game.trick.winner !== null) {
    hint = `${game.players[game.trick.winner].name} takes the trick`;
  } else if (game.phase === 'over') {
    hint = 'Deal complete';
  } else if (viewerSeat !== game.turn) {
    hint = `Waiting for ${activePlayer.name}`;
  } else if (selectedCard) {
    hint = `Swipe up ${selectedCard.rank}${SUIT_SYMBOL[selectedCard.suit]} to play`;
  } else if (effectiveTrick.plays.length === 0) {
    hint = 'Your lead — swipe up a card';
  } else if (voidInLed && effectiveTrick.ledSuit) {
    hint = shouldCallTrump
      ? `Void in ${SUIT_SYMBOL[effectiveTrick.ledSuit]} — swipe up to set trump`
      : `Void in ${SUIT_SYMBOL[effectiveTrick.ledSuit]} — swipe up any card`;
  } else if (effectiveTrick.ledSuit) {
    hint = `Follow ${SUIT_SYMBOL[effectiveTrick.ledSuit]} — swipe up`;
  }

  return (
    <section
      aria-label="Your hand"
      className="shrink-0 flex flex-col items-center gap-0.5 px-2 pb-[max(0.3rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] @3xl/stage:gap-1 @3xl/stage:px-4 @3xl/stage:pb-2.5"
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

      {/* Horizontal card fan with slight overlap and swipe-up play gesture */}
      <div
        ref={railRef}
        className="flex w-full items-end justify-center overflow-visible pt-3.5 @3xl/stage:pt-4"
        style={{ minHeight: cardH + 16 }}
      >
        {visibleHand.length === 0 ? (
          <span className="pb-2 text-xs uppercase tracking-[0.2em] text-white/40">
            {isDealing ? 'Preparing deal…' : 'No cards left'}
          </span>
        ) : (
          <div className="flex items-end justify-center overflow-visible">
            {visibleHand.map((card, idx) => {
              const playable =
                isMyTurn && legalIds.has(card.id) && !launchingCardId;
              const isMuted =
                isMyTurn && !legalIds.has(card.id) && !launchingCardId;
              const isDraggingThis = activeDrag?.cardId === card.id;
              const isLaunchingThis = launchingCardId === card.id;
              const isSelected = playable && selectedCardId === card.id;

              return (
                <div
                  key={card.id}
                  style={{
                    marginLeft: idx === 0 ? 0 : `${gapPx}px`,
                    zIndex: isLaunchingThis
                      ? 50
                      : isDraggingThis
                        ? 45
                        : isSelected
                          ? 40
                          : idx + 1,
                  }}
                  className="relative shrink-0 transition-[margin] duration-200 ease-out animate-card-deal"
                >
                  <PlayingCard
                    card={card}
                    size="lg"
                    interactive
                    disabled={!playable && !isLaunchingThis}
                    muted={isMuted}
                    selected={isSelected}
                    dragY={isDraggingThis ? activeDrag.liftPx : undefined}
                    launching={isLaunchingThis}
                    style={{
                      width: `${cardW}px`,
                      height: `${cardH}px`,
                    }}
                    onPointerDown={(e) => {
                      if (!playable) return;
                      const isRotated = window.matchMedia(
                        '(orientation: portrait) and (max-width: 1023px)',
                      ).matches;
                      try {
                        e.currentTarget.setPointerCapture(e.pointerId);
                      } catch {
                        // Ignore pointer capture errors
                      }
                      const initialLift = selectedCardId === card.id ? 14 : 8;
                      setSelectedCardId(card.id);
                      setActiveDrag({
                        cardId: card.id,
                        pointerId: e.pointerId,
                        startX: e.clientX,
                        startY: e.clientY,
                        startTime: performance.now(),
                        isRotated,
                        liftPx: initialLift,
                      });
                    }}
                    onPointerMove={(e) => {
                      if (
                        !activeDrag ||
                        activeDrag.cardId !== card.id ||
                        activeDrag.pointerId !== e.pointerId
                      ) {
                        return;
                      }
                      const visualUp = activeDrag.isRotated
                        ? e.clientX - activeDrag.startX
                        : activeDrag.startY - e.clientY;
                      const clampedLift = Math.max(
                        0,
                        Math.min(115, Math.round(visualUp + 12)),
                      );
                      setActiveDrag((prev) =>
                        prev && prev.cardId === card.id
                          ? { ...prev, liftPx: clampedLift }
                          : prev,
                      );
                    }}
                    onPointerUp={(e) => {
                      if (
                        !activeDrag ||
                        activeDrag.cardId !== card.id ||
                        activeDrag.pointerId !== e.pointerId
                      ) {
                        return;
                      }
                      const visualUp = activeDrag.isRotated
                        ? e.clientX - activeDrag.startX
                        : activeDrag.startY - e.clientY;
                      const elapsed = Math.max(
                        1,
                        performance.now() - activeDrag.startTime,
                      );
                      const velocity = visualUp / elapsed;

                      try {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      } catch {
                        // Ignore release errors
                      }

                      if (
                        visualUp >= 34 ||
                        (visualUp >= 18 && velocity >= 0.22)
                      ) {
                        launchPlay(card.id);
                      } else {
                        setActiveDrag(null);
                      }
                    }}
                    onPointerCancel={() => {
                      if (activeDrag?.cardId === card.id) {
                        setActiveDrag(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (!playable) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        launchPlay(card.id);
                      }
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
