import { X } from 'lucide-react';
import {
  GameState,
  getPlayerDawl,
  getPlayerPhit,
  getTeamDawl,
  getTeamPhit,
} from '@/src/lib/game/engine';
import { DawlPhitBox } from './DawlPhitBox';
import { PlayingCard } from './PlayingCard';

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm @3xl/stage:p-4"
      onClick={onClose}
    >
      <div
        className="gold-panel max-h-[90%] w-full max-w-lg overflow-y-auto rounded-2xl p-4 text-white animate-modal-enter @3xl/stage:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-amber-400/25 pb-2.5">
          <h2 className="font-display text-lg font-semibold text-amber-300 @3xl/stage:text-xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-3.5">{children}</div>
      </div>
    </div>
  );
}

export function TrophyModal({
  game,
  onClose,
}: {
  game: GameState;
  onClose: () => void;
}) {
  return (
    <ModalShell title="Match Standings" onClose={onClose}>
      <div className="grid grid-cols-2 gap-2.5">
        {game.teams.map((team) => (
          <DawlPhitBox
            key={team.id}
            variant="team"
            teamName={team.name.toUpperCase()}
            teamColor={team.id === 0 ? 'gold' : 'red'}
            dawl={getTeamDawl(team)}
            phit={getTeamPhit(team)}
            members={game.players
              .filter((p) => p.team === team.id)
              .map((p) => p.name)
              .join(' · ')}
          />
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-[10px] uppercase tracking-[0.2em] text-white/55">
          Individual Player Counts
        </p>
        <div className="grid grid-cols-2 gap-2">
          {game.players.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs"
            >
              <span className="truncate font-medium text-white">{p.name}</span>
              <span className="shrink-0 tabular-nums">
                <span className="font-bold text-amber-400">
                  {getPlayerDawl(p)}
                </span>
                <span className="mx-1 text-white/35">/</span>
                <span className="font-bold text-sky-400">
                  {getPlayerPhit(p)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </ModalShell>
  );
}

export function SeeCardsModal({
  game,
  viewerSeat,
  onClose,
}: {
  game: GameState;
  viewerSeat: number;
  onClose: () => void;
}) {
  const viewer = game.players[viewerSeat];

  return (
    <ModalShell title="Captured Tens & Trick Info" onClose={onClose}>
      <div className="space-y-4">
        {game.teams.map((team) => (
          <div
            key={team.id}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-3"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                {team.name} ({team.tricks} tricks)
              </span>
              <span className="tabular-nums text-white/70">
                <span className="font-bold text-amber-400">
                  {getTeamDawl(team)} Dawl
                </span>{' '}
                ·{' '}
                <span className="font-bold text-sky-400">
                  {getTeamPhit(team)} Phit
                </span>
              </span>
            </div>

            <div className="mt-2.5 flex min-h-[2.4rem] flex-wrap items-center gap-1.5">
              {team.tensCards.length > 0 ? (
                team.tensCards.map((c) => (
                  <PlayingCard key={c.id} card={c} size="xs" />
                ))
              ) : (
                <span className="text-[11px] text-white/40">
                  No 10s captured yet
                </span>
              )}
            </div>
          </div>
        ))}

        {viewer && viewer.won.length > 0 && (
          <div>
            <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-white/55">
              {viewer.name}&apos;s Won Cards ({viewer.won.length})
            </p>
            <div className="flex flex-wrap gap-1">
              {viewer.won.map((c) => (
                <PlayingCard key={c.id} card={c} size="xs" />
              ))}
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export function QuickRulesModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell title="How to Play DAWLCHUH" onClose={onClose}>
      <div className="space-y-2.5 text-xs leading-relaxed text-white/80 @3xl/stage:text-sm">
        <p>
          <strong className="text-amber-300">Teams:</strong> Four players sit in
          opposite partnerships — Team A (South &amp; North) vs Team B (East
          &amp; West).
        </p>
        <p>
          <strong className="text-amber-300">Follow Suit &amp; Trump:</strong>{' '}
          You must follow the led suit if able. The first time a player is
          void in the led suit and plays another suit, that suit automatically
          becomes the strongest trump suit for the rest of the deal.
        </p>
        <p>
          <strong className="text-amber-300">Dawl &amp; Phit:</strong>{' '}
          <span className="font-semibold text-amber-400">Dawl</span> counts
          captured <strong>10s</strong>;{' '}
          <span className="font-semibold text-sky-400">Phit</span> counts{' '}
          <strong>1</strong> for each trick caught without a 10 (tricks where
          a 10 is caught do not add to Phit). Play continues until all 4 tens
          are caught — finish ahead in tens (3–1) to win, or sweep all 4 tens
          for a <strong>CHHUKAWT</strong>.
        </p>
      </div>
    </ModalShell>
  );
}
