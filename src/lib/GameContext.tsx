import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { chooseBotMove } from './game/bot';
import {
  CreateGameOptions,
  GameState,
  PlayCardOptions,
  createGame,
  playCard,
} from './game/engine';
import { playCardSound, playTrickWonSound } from './game/sound';

interface GameContextValue {
  game: GameState | null;
  dealt: number;
  isDealing: boolean;
  startGame: (options: CreateGameOptions) => void;
  play: (playerId: number, cardId: string, options?: PlayCardOptions) => void;
  dealAgain: () => void;
  resetToSetup: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [game, setGame] = useState<GameState | null>(null);
  const [dealt, setDealt] = useState<number>(52);
  const lastOptionsRef = useRef<CreateGameOptions>({});

  const beginDealAnimation = useCallback(() => {
    setDealt(0);
  }, []);

  useEffect(() => {
    if (dealt >= 52) return;
    const timer = setInterval(() => {
      setDealt((prev) => {
        if (prev >= 52) {
          clearInterval(timer);
          return 52;
        }
        return prev + 1;
      });
    }, 38);
    return () => clearInterval(timer);
  }, [dealt]);

  const startGame = useCallback(
    (options: CreateGameOptions) => {
      lastOptionsRef.current = options;
      setGame(createGame(options));
      beginDealAnimation();
    },
    [beginDealAnimation],
  );

  const dealAgain = useCallback(() => {
    setGame(createGame(lastOptionsRef.current));
    beginDealAnimation();
  }, [beginDealAnimation]);

  const resetToSetup = useCallback(() => {
    setGame(null);
    setDealt(52);
  }, []);

  const play = useCallback(
    (playerId: number, cardId: string, options: PlayCardOptions = {}) => {
      setGame((prev) => {
        if (!prev) return prev;
        const next = playCard(prev, playerId, cardId, options);
        if (next === prev) return prev;

        const calledTrump =
          next.trick.trumpCaller === playerId && next.trick.plays.length > 0;
        playCardSound(calledTrump);

        if (next.trick.complete) {
          const hasTen = next.trick.plays.some((p) => p.card.rank === '10');
          setTimeout(() => playTrickWonSound(hasTen), 220);
        }
        return next;
      });
    },
    [],
  );

  const isDealing = game !== null && dealt < 52;

  // Bot turn scheduler
  useEffect(() => {
    if (!game || game.phase !== 'playing' || isDealing) return;
    const activePlayer = game.players[game.turn];
    if (!activePlayer?.isBot) return;

    const delay = game.trick.complete ? 1250 : 720;
    const timer = setTimeout(() => {
      const move = chooseBotMove(game, activePlayer.id);
      if (move) {
        play(activePlayer.id, move.cardId, {
          callTrump: move.callTrump,
          trumpScope: move.trumpScope,
        });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [game, isDealing, play]);

  const value = useMemo(
    () => ({
      game,
      dealt,
      isDealing,
      startGame,
      play,
      dealAgain,
      resetToSetup,
    }),
    [game, dealt, isDealing, startGame, play, dealAgain, resetToSetup],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
