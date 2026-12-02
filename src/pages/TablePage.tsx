import { useEffect, useRef, useState } from 'react';
import {
  QuickRulesModal,
  SeeCardsModal,
  TrophyModal,
} from '@/src/components/game/GameModals';
import { GameTable } from '@/src/components/game/GameTable';
import { HandRail } from '@/src/components/game/HandRail';
import { LandscapeStage } from '@/src/components/game/LandscapeStage';
import { ResultOverlay } from '@/src/components/game/ResultOverlay';
import { SetupPanel } from '@/src/components/game/SetupPanel';
import { TopControlBar } from '@/src/components/game/TopControlBar';
import { useGame } from '@/src/lib/GameContext';

export function TablePage() {
  const { game, dealt, isDealing, play, dealAgain, resetToSetup } = useGame();
  const [isCollecting, setIsCollecting] = useState(false);
  const [hotSeatViewer, setHotSeatViewer] = useState(0);
  const [modal, setModal] = useState<'trophy' | 'cards' | 'rules' | null>(null);
  const prevTrickKeyRef = useRef<string>('');

  useEffect(() => {
    document.title = 'DAWLCHUH — four-player trick-taking card game';
  }, []);

  const hasBots = game ? game.players.some((p) => p.isBot) : false;

  useEffect(() => {
    if (!game) {
      setIsCollecting(false);
      setHotSeatViewer(0);
      setModal(null);
      prevTrickKeyRef.current = '';
      return;
    }

    const key = `${game.trickNumber}-${game.trick.complete ? 'done' : 'open'}-${game.trick.plays.length}`;
    if (key === prevTrickKeyRef.current) return;
    prevTrickKeyRef.current = key;

    if (game.trick.complete && game.phase === 'playing') {
      setIsCollecting(true);
      const timer = setTimeout(() => {
        setIsCollecting(false);
        if (!hasBots) {
          setHotSeatViewer(game.turn);
        }
      }, 1220);
      return () => clearTimeout(timer);
    }

    setIsCollecting(false);
    if (!hasBots) {
      setHotSeatViewer(game.turn);
    }
  }, [game, hasBots]);

  if (!game) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-2 sm:px-6">
        <SetupPanel />
      </main>
    );
  }

  const viewerSeat = hasBots ? 0 : hotSeatViewer;

  return (
    <LandscapeStage>
      <TopControlBar
        onOpenTrophy={() => setModal('trophy')}
        onOpenSeeCards={() => setModal('cards')}
        onOpenRules={() => setModal('rules')}
        onShuffle={() => dealAgain()}
        onExit={resetToSetup}
      />

      <main className="flex flex-1 min-h-0 w-full flex-col justify-between gap-1">
        <GameTable game={game} viewerSeat={viewerSeat} dealt={dealt} />

        <HandRail
          game={game}
          viewerSeat={viewerSeat}
          isDealing={isDealing}
          isCollecting={isCollecting}
          dealt={dealt}
          onPlayCard={(cardId, options) => play(viewerSeat, cardId, options)}
        />
      </main>

      {modal === 'trophy' && (
        <TrophyModal game={game} onClose={() => setModal(null)} />
      )}
      {modal === 'cards' && (
        <SeeCardsModal
          game={game}
          viewerSeat={viewerSeat}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'rules' && (
        <QuickRulesModal onClose={() => setModal(null)} />
      )}

      <ResultOverlay
        game={game}
        onDealAgain={dealAgain}
        onChangePlayers={resetToSetup}
      />
    </LandscapeStage>
  );
}
