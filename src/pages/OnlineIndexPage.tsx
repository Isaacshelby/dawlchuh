import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import { generateRoomCode, sanitizeRoomCode } from '@/src/lib/online/codes';

export function OnlineIndexPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');

  useEffect(() => {
    document.title = 'Play Online — DAWLCHUH';
  }, []);

  const handleCreate = () => {
    const newCode = generateRoomCode();
    navigate(`/online/${newCode}`);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRoomCode(code);
    if (cleaned.length !== 6) return;
    navigate(`/online/${cleaned}`);
  };

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-gold/70">
        Online
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ivory sm:text-4xl">
        Play with friends
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-ivory/65 sm:text-base">
        Open a private table and share its six-character invite code with three
        other players. No accounts or logins required.
      </p>

      <div className="mt-7 space-y-4">
        <div className="rounded-2xl border border-gold/40 bg-gold/[0.08] p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/15 text-gold">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-ivory">
                  Create a table
                </h2>
                <p className="mt-0.5 text-xs text-ivory/60">
                  Generate a six-character invite code and take the first seat.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreate}
              className="shrink-0 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Create table
            </button>
          </div>
        </div>

        <form
          onSubmit={handleJoin}
          className="rounded-2xl border border-white/10 bg-card/90 p-5 sm:p-6"
        >
          <h2 className="font-display text-lg font-semibold text-ivory">
            Join with a code
          </h2>
          <p className="mt-0.5 text-xs text-ivory/55">
            Enter the six-character code shared by your table host.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              aria-label="Invite code"
              placeholder="ABC123"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(sanitizeRoomCode(e.target.value))}
              className="flex-1 rounded-xl border border-white/15 bg-felt-deep/80 px-4 py-2.5 font-mono text-base uppercase tracking-[0.26em] text-ivory placeholder:text-ivory/25 focus:border-gold/60 focus:outline-none focus:ring-1 focus:ring-gold/50"
            />
            <button
              type="submit"
              disabled={code.length !== 6}
              className="rounded-full border border-white/15 bg-white/[0.06] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Join
            </button>
          </div>
        </form>
      </div>

      <p className="mt-6 text-center text-xs text-ivory/45">
        Prefer one device?{' '}
        <Link
          to="/"
          className="text-gold/80 underline underline-offset-4 hover:text-gold"
        >
          Play hot-seat.
        </Link>
      </p>
    </main>
  );
}
