import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SEAT_LABELS } from '@/src/lib/game/engine';

interface JoinGateProps {
  code: string;
  seatIndex: number;
  onJoin: (name: string) => void;
}

export function JoinGate({ code, seatIndex, onJoin }: JoinGateProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim().slice(0, 18);
    if (!trimmed) return;
    onJoin(trimmed);
  };

  const seatLabel = SEAT_LABELS[seatIndex] ?? `Seat ${seatIndex + 1}`;
  const teamName = seatIndex % 2 === 0 ? 'Team A' : 'Team B';

  return (
    <div className="mx-auto max-w-md py-10 sm:py-16">
      <div className="rounded-2xl border border-white/10 bg-card/90 p-6 shadow-xl sm:p-8">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.26em] text-ivory/45">
          <span>Table {code}</span>
          <span>
            {seatLabel} · {teamName}
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-semibold text-ivory sm:text-3xl">
          Take your seat
        </h1>
        <p className="mt-1.5 text-sm text-ivory/60">
          Enter the name other players will see around the felt.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="online-name"
              className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-ivory/50"
            >
              Your name
            </label>
            <input
              id="online-name"
              type="text"
              autoFocus
              maxLength={18}
              placeholder={seatLabel}
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 18))}
              className="w-full rounded-xl border border-white/15 bg-felt-deep/80 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/30 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
            />
          </div>

          <button
            type="submit"
            disabled={name.trim().length === 0}
            className="w-full rounded-full bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Join the table
          </button>
        </form>

        <p className="mt-4 text-xs text-ivory/45">
          Cards are dealt server-side; your browser only ever receives your own
          hand.
        </p>

        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <Link
            to="/online"
            className="text-xs text-ivory/55 transition-colors hover:text-ivory"
          >
            ← Back
          </Link>
        </div>
      </div>
    </div>
  );
}
