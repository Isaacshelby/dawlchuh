import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  QuickRulesModal,
  SeeCardsModal,
  TrophyModal,
} from '@/src/components/game/GameModals';
import { GameTable } from '@/src/components/game/GameTable';
import { HandRail } from '@/src/components/game/HandRail';
import { LandscapeStage } from '@/src/components/game/LandscapeStage';
import { ResultOverlay } from '@/src/components/game/ResultOverlay';
import { TopControlBar } from '@/src/components/game/TopControlBar';
import { JoinGate } from '@/src/components/online/JoinGate';
import { Lobby } from '@/src/components/online/Lobby';
import { RoomState } from '@/src/components/online/RoomState';
import { playCardSound, playTrickWonSound } from '@/src/lib/game/sound';
import { isValidRoomCode } from '@/src/lib/online/codes';
import { useTenRoom } from '@/src/lib/online/useTenRoom';

export function OnlineRoomPage() {
  const { code: rawCode = '' } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const code = rawCode.toUpperCase();
  const validCode = isValidRoomCode(code);

  const { view, status, error, send } = useTenRoom(code);
  const [isCollecting, setIsCollecting] = useState(false);
  const [modal, setModal] = useState<'trophy' | 'cards' | 'rules' | null>(null);
  const prevTrickSigRef = useRef<string>('');
  const prevPlaysCountRef = useRef<number>(0);

  useEffect(() => {
    document.title = validCode ? `Table ${code} — DAWLCHUH` : 'Online — DAWLCHUH';
  }, [code, validCode]);

  const game = view?.game ?? null;

  useEffect(() => {
    if (!game) {
      setIsCollecting(false);
      setModal(null);
      prevTrickSigRef.current = '';
      prevPlaysCountRef.current = 0;
      return;
    }

    const totalPlays = game.trick.plays.length;
    if (totalPlays > prevPlaysCountRef.current && totalPlays > 0) {
      playCardSound(Boolean(game.trick.trumpCaller !== null && totalPlays > 1));
    }
    prevPlaysCountRef.current = totalPlays;

    const sig = `${game.trickNumber}-${game.trick.complete ? 'done' : 'open'}-${game.trick.winner ?? 'x'}`;
    if (sig === prevTrickSigRef.current) return;
    prevTrickSigRef.current = sig;

    if (game.trick.complete && game.phase === 'playing') {
      const hasTen = game.trick.plays.some((p) => p.card.rank === '10');
      setTimeout(() => playTrickWonSound(hasTen), 220);

      setIsCollecting(true);
      const timer = setTimeout(() => {
        setIsCollecting(false);
      }, 1220);
      return () => clearTimeout(timer);
    }

    setIsCollecting(false);
  }, [game]);

  if (!validCode) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <RoomState mode="error" reason="invalid" />
      </main>
    );
  }

  if (status === 'error' || error) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <RoomState mode="error" reason={error ?? 'unreachable'} />
      </main>
    );
  }

  if (status === 'connecting' || !view) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <RoomState mode="loading" />
      </main>
    );
  }

  if (!view.started || !view.game) {
    const mySeat = view.seats[view.you];
    const hasJoined = Boolean(mySeat && mySeat.name.trim().length > 0);

    return (
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {!hasJoined ? (
          <JoinGate
            code={code}
            seatIndex={view.you}
            onJoin={(name) => send({ type: 'join', name })}
          />
        ) : (
          <Lobby
            code={code}
            view={view}
            onStart={() => send({ type: 'start' })}
          />
        )}
      </main>
    );
  }

  const disconnectedSeats = view.seats.map((s) => Boolean(s && !s.connected));

  return (
    <LandscapeStage>
      <TopControlBar
        onlineCode={code}
        canShuffle={Boolean(view.game.result)}
        onOpenTrophy={() => setModal('trophy')}
        onOpenSeeCards={() => setModal('cards')}
        onOpenRules={() => setModal('rules')}
        onShuffle={() => send({ type: 'restart' })}
        onExit={() => navigate('/online')}
      />

      <main className="flex flex-1 min-h-0 w-full flex-col justify-between gap-1">
        <GameTable
          game={view.game}
          viewerSeat={view.you}
          disconnectedSeats={disconnectedSeats}
        />

        <HandRail
          game={view.game}
          viewerSeat={view.you}
          isCollecting={isCollecting}
          onPlayCard={(cardId, options) =>
            send({
              type: 'play',
              cardId,
              callTrump: options.callTrump,
              trumpScope: options.trumpScope,
            })
          }
        />
      </main>

      {modal === 'trophy' && (
        <TrophyModal game={view.game} onClose={() => setModal(null)} />
      )}
      {modal === 'cards' && (
        <SeeCardsModal
          game={view.game}
          viewerSeat={view.you}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'rules' && (
        <QuickRulesModal onClose={() => setModal(null)} />
      )}

      <ResultOverlay
        game={view.game}
        onDealAgain={() => send({ type: 'restart' })}
      />
    </LandscapeStage>
  );
}
