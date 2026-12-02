import { GameState } from '@/src/lib/game/engine';
import { PlayingCard } from './PlayingCard';

interface ScoreboardProps {
  game: GameState;
}

export function Scoreboard({ game }: ScoreboardProps) {
  const [teamA, teamB] = game.teams;
  const leadingTeamId =
    teamA.tens !== teamB.tens
      ? teamA.tens > teamB.tens
        ? 0
        : 1
      : teamA.cards !== teamB.cards
        ? teamA.cards > teamB.cards
          ? 0
          : 1
        : null;

  return (
    <aside aria-label="Scoreboard" className="space-y-2 lg:space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-1">
        {game.teams.map((team) => {
          const isLeading = leadingTeamId === team.id;
          const dotColor = team.id === 0 ? 'bg-team-a' : 'bg-team-b';
          const partners = game.players
            .filter((p) => p.team === team.id)
            .map((p) => p.name)
            .join(' · ');

          return (
            <div
              key={team.id}
              className={`rounded-xl border p-2.5 transition-colors sm:rounded-2xl sm:p-4 ${
                isLeading
                  ? 'border-gold/50 bg-gold/[0.07]'
                  : 'border-white/10 bg-card/85'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${dotColor}`} />
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ivory/85 sm:text-[10px] sm:tracking-[0.22em]">
                      {team.name}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[10px] text-ivory/45 sm:text-[11px]">
                    {partners}
                  </p>
                </div>

                <div
                  className="flex shrink-0 items-center gap-0.5 pt-0.5 sm:gap-1"
                  aria-label={`${team.tens} of 3 tens`}
                >
                  {[0, 1, 2].map((pipIdx) => (
                    <span
                      key={pipIdx}
                      className={`h-1.5 w-1.5 rounded-full border transition-colors sm:h-2 sm:w-2 ${
                        pipIdx < team.tens
                          ? 'border-gold bg-gold'
                          : 'border-white/20 bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-1.5 flex items-end justify-between gap-1.5 sm:mt-3 sm:gap-2">
                <div className="flex items-baseline gap-1 sm:gap-1.5">
                  <span className="font-display text-xl font-semibold tabular-nums leading-none text-ivory sm:text-3xl">
                    {team.tens}/3
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.14em] text-ivory/45 sm:text-[10px] sm:tracking-[0.18em]">
                    tens
                  </span>
                </div>

                <div className="text-right text-[9.5px] leading-tight tabular-nums text-ivory/55 sm:text-[11px]">
                  <div>{team.cards} cards</div>
                  <div>{team.tricks} tricks</div>
                </div>
              </div>

              <div className="mt-1.5 flex min-h-[2.1rem] items-center gap-1 border-t border-white/[0.07] pt-1.5 sm:mt-3 sm:min-h-[2.6rem] sm:gap-1.5 sm:pt-2.5">
                {team.tensCards.length > 0 ? (
                  team.tensCards.map((card) => (
                    <PlayingCard key={card.id} card={card} size="xs" />
                  ))
                ) : (
                  <span className="text-[9px] uppercase tracking-[0.14em] text-ivory/30 sm:text-[10px] sm:tracking-[0.16em]">
                    no tens yet
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="hidden text-center text-[10px] uppercase tracking-[0.2em] text-ivory/35 lg:block">
        First to three tens takes the deal
      </p>
    </aside>
  );
}
