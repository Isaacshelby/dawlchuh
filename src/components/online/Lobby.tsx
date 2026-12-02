import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SEAT_LABELS } from '@/src/lib/game/engine';
import { RoomView } from '@/src/lib/online/useTenRoom';

interface LobbyProps {
  code: string;
  view: RoomView;
  onStart: () => void;
}

export function Lobby({ code, view, onStart }: LobbyProps) {
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const handleCopy = async (type: 'code' | 'link') => {
    const text =
      type === 'code'
        ? code
        : `${window.location.origin}/online/${code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const seatedCount = view.seats.filter(
    (s) => s !== null && s.name.trim().length > 0,
  ).length;
  const allReady = seatedCount === 4;

  return (
    <div className="mx-auto max-w-xl py-6 short-landscape:py-3 sm:py-12">
      <div className="rounded-2xl border border-white/10 bg-card/90 p-6 shadow-xl short-landscape:p-4 sm:p-8">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.34em] text-gold/70">
            Invite code
          </p>
          <div className="mt-2 font-mono text-3xl font-semibold tracking-[0.28em] text-ivory sm:text-4xl">
            {code}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 short-landscape:mt-2.5">
            <button
              type="button"
              onClick={() => handleCopy('code')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {copiedType === 'code' ? (
                <Check className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-ivory/55" aria-hidden="true" />
              )}
              <span>Code</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('link')}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory/80 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              {copiedType === 'link' ? (
                <Check className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-ivory/55" aria-hidden="true" />
              )}
              <span>Invite link</span>
            </button>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 min-[540px]:grid-cols-2 short-landscape:mt-4 short-landscape:gap-2">
          {[0, 1, 2, 3].map((seatIdx) => {
            const seat = view.seats[seatIdx];
            const isYou = seatIdx === view.you;
            const teamDot = seatIdx % 2 === 0 ? 'bg-team-a' : 'bg-team-b';
            const teamName = seatIdx % 2 === 0 ? 'Team A' : 'Team B';
            const hasName = Boolean(seat && seat.name.trim().length > 0);

            return (
              <div
                key={seatIdx}
                className={`rounded-xl border p-3.5 transition-colors ${
                  isYou
                    ? 'border-gold/45 bg-gold/[0.07]'
                    : 'border-white/10 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-ivory/45">
                  <span className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${teamDot}`} />
                    <span>
                      {SEAT_LABELS[seatIdx]} · {teamName}
                    </span>
                  </span>
                  {isYou && (
                    <span className="font-semibold text-gold">you</span>
                  )}
                </div>

                <div className="mt-1.5 truncate font-display text-lg font-medium text-ivory">
                  {hasName ? (
                    seat!.name
                  ) : (
                    <span className="text-sm font-body italic text-ivory/35">
                      Open seat
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between text-xs text-ivory/55">
          <span className="tabular-nums">{seatedCount} of 4 seated</span>
          <span>Team A vs Team B</span>
        </div>

        <button
          type="button"
          disabled={!allReady}
          onClick={onStart}
          className="mt-5 w-full rounded-full bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {allReady ? 'Deal the cards' : 'Waiting for players'}
        </button>
      </div>
    </div>
  );
}
