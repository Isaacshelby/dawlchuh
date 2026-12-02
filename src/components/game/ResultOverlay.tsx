import { useEffect, useState } from 'react';
import { Card } from '@/src/lib/game/cards';
import { GameState, getTeamPhit } from '@/src/lib/game/engine';
import { PlayingCard } from './PlayingCard';

interface ResultOverlayProps {
  game: GameState;
  onDealAgain: () => void;
  onChangePlayers?: () => void;
}

const FOUR_TENS: Card[] = [
  { id: '10S', rank: '10', suit: 'S' },
  { id: '10H', rank: '10', suit: 'H' },
  { id: '10D', rank: '10', suit: 'D' },
  { id: '10C', rank: '10', suit: 'C' },
];

export function ResultOverlay({
  game,
  onDealAgain,
  onChangePlayers,
}: ResultOverlayProps) {
  const result = game.result;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!result) {
      setReady(false);
      return;
    }
    const timer = setTimeout(() => setReady(true), 1100);
    return () => clearTimeout(timer);
  }, [result]);

  if (!result || !ready) return null;

  const isChhukawt = result.kind === 'chhukawt';
  const isDraw = result.kind === 'draw' || result.winnerTeam === null;
  const winnerTeam =
    result.winnerTeam !== null ? game.teams[result.winnerTeam] : null;

  let reason = '';
  if (isChhukawt && winnerTeam) {
    reason = `${winnerTeam.name} swept all four tens in ${result.trickNumber} tricks.`;
  } else if (result.kind === 'tens' && winnerTeam) {
    if (result.tens[winnerTeam.id] >= 3) {
      reason = `Three tens captured after ${result.trickNumber} tricks.`;
    } else {
      const other = 1 - winnerTeam.id;
      reason = `${result.tens[winnerTeam.id]} tens to ${result.tens[other]} over thirteen tricks.`;
    }
  } else if (result.kind === 'cards') {
    reason = 'Level on tens — decided on cards captured.';
  } else {
    reason = 'Same number of tens, same number of cards.';
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-title"
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm @3xl/stage:p-4"
    >
      <div className="max-h-[92%] w-full max-w-lg overflow-y-auto rounded-2xl border border-gold/45 bg-card p-4 text-center shadow-[0_32px_80px_-16px_rgba(0,0,0,0.95)] animate-modal-enter @3xl/stage:p-6 @5xl/stage:p-7">
        {isChhukawt ? (
          <div className="mb-2 flex items-center justify-center gap-2 @3xl/stage:mb-3.5">
            {FOUR_TENS.map((ten) => (
              <PlayingCard key={ten.id} card={ten} size="sm" />
            ))}
          </div>
        ) : (
          <div className="mb-2 flex items-center justify-center gap-2 @3xl/stage:mb-3.5">
            {[0, 1, 2, 3].map((idx) => {
              const winnerTens =
                result.winnerTeam !== null
                  ? result.tens[result.winnerTeam]
                  : 2;
              return (
                <span
                  key={idx}
                  className={`h-2.5 w-2.5 rounded-full border ${
                    idx < winnerTens
                      ? 'border-gold bg-gold'
                      : 'border-white/20 bg-transparent'
                  }`}
                />
              );
            })}
          </div>
        )}

        <p className="text-[10px] uppercase tracking-[0.3em] text-gold/75">
          {isChhukawt ? 'all four tens' : 'deal complete'}
        </p>

        <h2
          id="result-title"
          className={`mt-1 font-display font-semibold ${
            isChhukawt
              ? 'gold-ink text-2xl tracking-[0.14em] uppercase @3xl/stage:text-4xl'
              : 'text-2xl text-ivory @3xl/stage:text-3xl'
          }`}
        >
          {isChhukawt
            ? 'CHHUKAWT'
            : isDraw
              ? 'Dead heat'
              : `${winnerTeam?.name} wins`}
        </h2>

        <p className="mt-1.5 text-xs text-ivory/70 @3xl/stage:mt-2 @3xl/stage:text-sm">
          {reason}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2.5 text-left @3xl/stage:mt-5 @3xl/stage:gap-3">
          {game.teams.map((team) => {
            const isWin = result.winnerTeam === team.id;
            const dotColor = team.id === 0 ? 'bg-amber-400' : 'bg-red-500';
            const phit = getTeamPhit(team);
            return (
              <div
                key={team.id}
                className={`rounded-xl border p-2.5 @3xl/stage:p-3.5 ${
                  isWin
                    ? 'border-gold/55 bg-gold/10'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory/85">
                    {team.name}
                  </span>
                </div>
                <div className="mt-1 flex items-baseline gap-3 tabular-nums">
                  <div>
                    <span className="font-display text-xl font-bold text-amber-400 @3xl/stage:text-2xl">
                      {team.tens}
                    </span>{' '}
                    <span className="text-[10px] uppercase tracking-wider text-white/65">
                      Dawl
                    </span>
                  </div>
                  <div>
                    <span className="font-display text-xl font-bold text-sky-400 @3xl/stage:text-2xl">
                      {phit}
                    </span>{' '}
                    <span className="text-[10px] uppercase tracking-wider text-white/65">
                      Phit
                    </span>
                  </div>
                </div>
                <div className="mt-0.5 text-[11px] tabular-nums text-ivory/50">
                  {team.cards} cards · {team.tricks} tricks
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex flex-row gap-2.5 @3xl/stage:mt-5">
          <button
            type="button"
            onClick={onDealAgain}
            className="flex-1 rounded-full bg-gold px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold @3xl/stage:py-2.5"
          >
            Deal again
          </button>
          {onChangePlayers && (
            <button
              type="button"
              onClick={onChangePlayers}
              className="flex-1 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold @3xl/stage:py-2.5"
            >
              Change players
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
