import { Link } from 'react-router-dom';

const SECTIONS = [
  {
    num: '01',
    title: 'The deal',
    body: 'Four players sit in two opposite partnerships — Team A (South and North) against Team B (East and West). All 52 cards are dealt one at a time in rotation so every seat holds 13 cards. South leads the opening trick, and play moves anti-clockwise.',
  },
  {
    num: '02',
    title: 'Following suit',
    body: 'The first card played to a trick sets the led suit. Every other player must follow with a card of that same suit if they hold one. Only when you have no cards of the led suit are you free to play any card in your hand.',
  },
  {
    num: '03',
    title: 'Establishing trump',
    body: 'Before a trump suit is established, the first player who is void in the led suit and plays a card of another suit automatically sets that suit as trump. Once established, that trump suit stays the strongest suit for the rest of the deal.',
  },
  {
    num: '04',
    title: 'Taking the trick',
    body: 'If any trump card was played to the trick, the highest trump wins it. Otherwise, the highest card of the led suit takes the trick (Ace high down to 2). The winner collects all four cards for their team and leads the next trick.',
  },
  {
    num: '05',
    title: 'Scoring',
    body: 'Every 10 captured in a won trick counts toward your team total, and play continues until all four tens have been captured. Finishing ahead at 3–1 once all four tens are caught wins the deal, while capturing all four tens is a CHHUKAWT sweep. If the tens finish at 2–2, play completes all thirteen tricks and the team with more captured cards takes the deal; identical tens and cards end in a dead heat.',
  },
  {
    num: '06',
    title: 'Hot-seat play',
    body: 'Deal a hot-seat game to pass a single phone or laptop around the table. Only the active seat’s cards are shown in the hand rail while the other three hands stay face-down on the felt.',
  },
  {
    num: '07',
    title: 'Playing online',
    body: 'Create a private table to get a six-character invite code and link. Share it with three friends; each browser connects to its own seat and never receives another player’s private cards.',
  },
];

export function RulesContent() {
  return (
    <div className="mx-auto max-w-3xl py-6 sm:py-10">
      <p className="text-[10px] font-medium uppercase tracking-[0.34em] text-gold/70">
        The rules
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ivory sm:text-4xl">
        How to play DAWLCHUH
      </h1>
      <p className="mt-2.5 text-sm leading-relaxed text-ivory/65 sm:text-base">
        Thirteen tricks, four tens, two partnerships. Here is everything you
        need to take your seat at the table.
      </p>

      <div className="mt-7 space-y-3.5">
        {SECTIONS.map((sec) => (
          <section
            key={sec.num}
            className="rounded-2xl border border-white/10 bg-card/85 p-5 sm:p-6"
          >
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs text-gold/70">{sec.num}</span>
              <h2 className="font-display text-lg font-semibold text-ivory sm:text-xl">
                {sec.title}
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ivory/70">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8">
        <Link
          to="/"
          className="inline-flex items-center rounded-full border border-gold/45 bg-gold/10 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Back to the table
        </Link>
      </div>
    </div>
  );
}
