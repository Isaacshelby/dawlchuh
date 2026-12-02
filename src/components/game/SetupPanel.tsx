import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Users } from 'lucide-react';
import { Card } from '@/src/lib/game/cards';
import { useGame } from '@/src/lib/GameContext';
import { PlayingCard } from './PlayingCard';
import { ThemeSelector } from './ThemeSelector';

const FANNED_TENS: Array<{ card: Card; rotate: number; y: number }> = [
  { card: { id: '10S', rank: '10', suit: 'S' }, rotate: -6, y: 4 },
  { card: { id: '10H', rank: '10', suit: 'H' }, rotate: -2, y: 0 },
  { card: { id: '10D', rank: '10', suit: 'D' }, rotate: 2, y: 0 },
  { card: { id: '10C', rank: '10', suit: 'C' }, rotate: 6, y: 4 },
];

export function SetupPanel() {
  const { startGame } = useGame();
  const [names, setNames] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [trumpCalls, setTrumpCalls] = useState(true);

  const updateName = (seatIdx: number, value: string) => {
    setNames((prev) => {
      const next: [string, string, string, string] = [...prev] as [
        string,
        string,
        string,
        string,
      ];
      next[seatIdx] = value.slice(0, 18);
      return next;
    });
  };

  const handleBotsGame = () => {
    startGame({
      names: [
        names[0].trim() || 'Player',
        names[1].trim() || 'Bot-1',
        names[2].trim() || 'Bot-2',
        names[3].trim() || 'Bot-3',
      ],
      bots: [false, true, true, true],
      trumpCalls,
    });
  };

  const handleHotSeatGame = () => {
    startGame({
      names: [
        names[0].trim() || 'South',
        names[1].trim() || 'East',
        names[2].trim() || 'North',
        names[3].trim() || 'West',
      ],
      bots: [false, false, false, false],
      trumpCalls,
    });
  };

  return (
    <div className="mx-auto max-w-3xl py-4 short-landscape:py-2 sm:py-8">
      <div className="text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.4em] text-gold/75">
          DAWLCHUH
        </p>

        <div className="mt-5 flex items-center justify-center short-landscape:mt-3">
          {FANNED_TENS.map(({ card, rotate, y }, idx) => (
            <div
              key={card.id}
              style={{
                transform: `rotate(${rotate}deg) translateY(${y}px)`,
              }}
              className={idx === 0 ? '' : '-ml-3.5 sm:-ml-3'}
            >
              <PlayingCard card={card} size="md" />
            </div>
          ))}
        </div>

        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-ivory text-balance short-landscape:mt-3 short-landscape:text-2xl sm:text-5xl">
          Take the tens. Take the deal.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/65 short-landscape:mt-1.5 sm:text-base">
          A classic four-player, two-team trick-taking game played with a 52-card
          pack. Follow suit when you can, call trump when you are void, and
          capture three tens to claim the deal.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-card/90 p-5 shadow-xl short-landscape:mt-4 short-landscape:p-4 sm:p-7">
        <div className="grid grid-cols-1 gap-5 min-[540px]:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-team-a" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ivory/85">
                  Team A
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                partners opposite
              </span>
            </div>

            <div>
              <label
                htmlFor="seat-0"
                className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-ivory/50"
              >
                South
              </label>
              <input
                id="seat-0"
                type="text"
                maxLength={18}
                placeholder="South"
                value={names[0]}
                onChange={(e) => updateName(0, e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-felt-deep/70 px-3.5 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
              />
            </div>

            <div>
              <label
                htmlFor="seat-2"
                className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-ivory/50"
              >
                North
              </label>
              <input
                id="seat-2"
                type="text"
                maxLength={18}
                placeholder="North"
                value={names[2]}
                onChange={(e) => updateName(2, e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-felt-deep/70 px-3.5 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-team-b" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ivory/85">
                  Team B
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                partners opposite
              </span>
            </div>

            <div>
              <label
                htmlFor="seat-1"
                className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-ivory/50"
              >
                East
              </label>
              <input
                id="seat-1"
                type="text"
                maxLength={18}
                placeholder="East"
                value={names[1]}
                onChange={(e) => updateName(1, e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-felt-deep/70 px-3.5 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
              />
            </div>

            <div>
              <label
                htmlFor="seat-3"
                className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-ivory/50"
              >
                West
              </label>
              <input
                id="seat-3"
                type="text"
                maxLength={18}
                placeholder="West"
                value={names[3]}
                onChange={(e) => updateName(3, e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-felt-deep/70 px-3.5 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
              />
            </div>
          </div>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 transition-colors hover:bg-white/[0.04]">
          <input
            type="checkbox"
            checked={trumpCalls}
            onChange={(e) => setTrumpCalls(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-white/25 bg-felt-deep accent-[hsl(var(--gold))]"
          />
          <div>
            <span className="block text-sm font-medium text-ivory">
              Allow trump calls
            </span>
            <span className="mt-0.5 block text-xs text-ivory/50">
              When void in the led suit, a player may name the suit they play as
              trump for that trick or the rest of the deal.
            </span>
          </div>
        </label>

        <ThemeSelector />

        <div className="mt-6 flex flex-col gap-3 min-[540px]:flex-row">
          <button
            type="button"
            onClick={handleBotsGame}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>Play with Bots</span>
          </button>

          <Link
            to="/online"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Play with Human</span>
          </Link>
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={handleHotSeatGame}
            className="text-xs text-ivory/60 underline underline-offset-4 transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Or deal a hot-seat game on this device
          </button>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-ivory/45">
        Hot-seat games reveal only the active seat&apos;s hand on screen.{' '}
        <Link
          to="/rules"
          className="text-gold/80 underline underline-offset-4 hover:text-gold"
        >
          Read the rules
        </Link>
      </p>
    </div>
  );
}
