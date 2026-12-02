import { Link } from 'react-router-dom';
import { RoomErrorReason } from '@/src/lib/online/useTenRoom';

interface RoomStateProps {
  mode: 'loading' | 'error';
  reason?: RoomErrorReason;
}

const ERROR_MESSAGES: Record<Exclude<RoomErrorReason, null>, { title: string; detail: string }> = {
  invalid: {
    title: "That code isn't valid",
    detail: 'Invite codes are six letters or numbers. Check the code and try again.',
  },
  unreachable: {
    title: "Couldn't reach that table",
    detail: 'The connection timed out. Check your connection or start a fresh table.',
  },
  full: {
    title: 'That table is full',
    detail: 'All four seats at this table are already taken.',
  },
  started: {
    title: 'That deal is already under way',
    detail: 'This table has already dealt the cards and cannot accept new seats.',
  },
};

export function RoomState({ mode, reason }: RoomStateProps) {
  if (mode === 'loading') {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="rounded-2xl border border-white/10 bg-card/90 p-8 shadow-xl">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-gold/25 border-t-gold" />
          <p className="mt-4 font-display text-xl text-ivory">
            Joining the table…
          </p>
          <p className="mt-1.5 text-xs text-ivory/50">
            Connecting to the room server.
          </p>
        </div>
      </div>
    );
  }

  const copy = ERROR_MESSAGES[reason ?? 'unreachable'];

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <div className="rounded-2xl border border-white/10 bg-card/90 p-8 shadow-xl">
        <p className="text-[10px] uppercase tracking-[0.3em] text-ivory/45">
          Table unavailable
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ivory">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm text-ivory/60">{copy.detail}</p>

        <div className="mt-6">
          <Link
            to="/online"
            className="inline-flex items-center rounded-full border border-gold/45 bg-gold/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Back to online
          </Link>
        </div>
      </div>
    </div>
  );
}
