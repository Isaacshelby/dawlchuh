import { Card, RANK_VALUE, Suit } from './cards';
import {
  GameState,
  TrumpScope,
  canCallTrump,
  getEffectiveTrick,
  getLegalCards,
  resolveTrickWinner,
} from './engine';

export interface BotMove {
  cardId: string;
  callTrump: boolean;
  trumpScope: TrumpScope;
}

function isTenCaughtInSuit(state: GameState, suit: Suit): boolean {
  return state.players.some((p) =>
    p.won.some((c) => c.suit === suit && c.rank === '10'),
  );
}

function isHighestRemainingInSuit(
  state: GameState,
  playerId: number,
  card: Card,
): boolean {
  const myRank = RANK_VALUE[card.rank];
  const seenHigher = new Set<string>();

  for (const p of state.players) {
    for (const c of p.won) {
      if (c.suit === card.suit && RANK_VALUE[c.rank] > myRank) {
        seenHigher.add(c.id);
      }
    }
  }
  for (const play of state.trick.plays) {
    if (play.card.suit === card.suit && RANK_VALUE[play.card.rank] > myRank) {
      seenHigher.add(play.card.id);
    }
  }
  for (const c of state.players[playerId].hand) {
    if (c.suit === card.suit && RANK_VALUE[c.rank] > myRank) {
      seenHigher.add(c.id);
    }
  }

  const totalHigherRanks = 14 - myRank; // e.g., Ace(14) -> 0, King(13) -> 1
  return seenHigher.size >= totalHigherRanks;
}

function getSuitTrumpScore(hand: Card[], suit: Suit): number {
  const cards = hand.filter((c) => c.suit === suit);
  if (cards.length === 0) return -Infinity;

  const count = cards.length;
  let maxRank = 0;
  let sumRank = 0;
  let highHonors = 0;

  for (const c of cards) {
    const val = RANK_VALUE[c.rank];
    if (val > maxRank) maxRank = val;
    sumRank += val;
    if (val >= 11) highHonors += 1;
  }

  // Prioritize the suit with the most cards and highest card ranks
  return count * 100 + maxRank * 8 + highHonors * 22 + sumRank;
}

function getBestTrumpSuit(hand: Card[], ledSuit: Suit | null): Suit | null {
  let bestSuit: Suit | null = null;
  let bestScore = -Infinity;

  const suits: Suit[] = ['S', 'H', 'D', 'C'];
  for (const suit of suits) {
    if (suit === ledSuit) continue;
    const score = getSuitTrumpScore(hand, suit);
    if (score > bestScore) {
      bestScore = score;
      bestSuit = suit;
    }
  }
  return bestSuit;
}

export function chooseBotMove(state: GameState, playerId: number): BotMove | null {
  const legal = getLegalCards(state, playerId);
  if (legal.length === 0) return null;

  const player = state.players[playerId];
  const trick = getEffectiveTrick(state);
  const isLeading = trick.plays.length === 0;
  const isLastPlayer = trick.plays.length === 3;
  const mayCallTrump = canCallTrump(state, playerId);
  const myTeam = player.team;
  const partnerId = (playerId + 2) % 4;

  const suitCounts: Record<Suit, number> = { S: 0, H: 0, D: 0, C: 0 };
  for (const c of player.hand) {
    suitCounts[c.suit] += 1;
  }

  // Remember partner's first played/led suit (specifically Seat 0's opening card, or partner's first lead)
  const partnerFirstSuit =
    state.firstLeadSuitByPlayer?.[partnerId] ??
    (partnerId === 0 ? state.firstSuitByPlayer?.[0] ?? null : null);

  const partnerFirstSuitCards = partnerFirstSuit
    ? legal.filter((c) => c.suit === partnerFirstSuit)
    : [];
  const canReturnPartnerFirstSuit =
    partnerFirstSuit !== null && partnerFirstSuitCards.length > 0;

  const tensAlreadyOnTable = trick.plays.filter((p) => p.card.rank === '10').length;
  const enemyPlayedInTrick = trick.plays.some(
    (p) => state.players[p.playerId].team !== myTeam,
  );
  const ledTenUncaught =
    trick.ledSuit !== null && !isTenCaughtInSuit(state, trick.ledSuit);
  const bestTrumpSuit = mayCallTrump
    ? getBestTrumpSuit(player.hand, trick.ledSuit)
    : null;

  const playedSet = new Set(trick.plays.map((p) => p.playerId));
  const unplayedOpponents = state.players
    .filter((p) => p.id !== playerId && p.team !== myTeam && !playedSet.has(p.id))
    .map((p) => p.id);

  const currentWinningPlay =
    !isLeading && trick.ledSuit
      ? resolveTrickWinner(trick.plays, trick.ledSuit, trick.trumpSuit)
      : null;
  const currentWinningTeam = currentWinningPlay
    ? state.players[currentWinningPlay.playerId].team
    : null;
  const currentWinningRank = currentWinningPlay
    ? RANK_VALUE[currentWinningPlay.card.rank]
    : 0;

  const partnerWinningCard =
    currentWinningTeam === myTeam ? (currentWinningPlay?.card ?? null) : null;
  const partnerHasBossCard =
    partnerWinningCard !== null &&
    isHighestRemainingInSuit(state, playerId, partnerWinningCard);
  const enemyKnownVoidInLed =
    trick.ledSuit !== null &&
    unplayedOpponents.some((oppId) =>
      state.voidSuitsByPlayer?.[oppId]?.includes(trick.ledSuit!),
    );
  const partnerGuaranteed =
    currentWinningTeam === myTeam &&
    (isLastPlayer ||
      (partnerWinningCard !== null &&
        partnerHasBossCard &&
        (trick.trumpSuit === null ||
          partnerWinningCard.suit === trick.trumpSuit ||
          !enemyKnownVoidInLed)));

  let bestMove: BotMove = {
    cardId: legal[0].id,
    callTrump: false,
    trumpScope: 'trick',
  };
  let bestScore = -Infinity;

  for (const card of legal) {
    const rank = RANK_VALUE[card.rank];
    const isTen = card.rank === '10';
    const tinyTiebreak = (Math.random() - 0.5) * 0.4;

    if (isLeading) {
      let score = tinyTiebreak;

      // 1. When bot catches a trick and partner's first suit is in hand, play partner's first suit!
      if (canReturnPartnerFirstSuit && card.suit === partnerFirstSuit) {
        score += 500;
        if (isTen) {
          // Only lead partner's suit 10 if it's the guaranteed highest or only card
          const onlyTenLeft = partnerFirstSuitCards.every((c) => c.rank === '10');
          score += isHighestRemainingInSuit(state, playerId, card)
            ? 20
            : onlyTenLeft
              ? -80
              : -260;
        } else {
          // Prefer low safe card of partner's first suit
          score += (15 - rank) * 1.4;
        }
      } else {
        // 2. When leading for itself, play from its least (shortest) suit and lowest card so it can go void & choose trump
        score += (13 - suitCounts[card.suit]) * 24;
        score += (15 - rank) * 2.2;
        if (isTen) {
          score -= 130;
        }
        if (state.dealTrump && card.suit === state.dealTrump) {
          score -= 70;
        }
        if (!state.dealTrump && suitCounts[card.suit] <= 2 && !isTen) {
          score += 18;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMove = {
          cardId: card.id,
          callTrump: false,
          trumpScope: 'trick',
        };
      }
      continue;
    }

    const canTrumpThisCard = mayCallTrump && card.suit !== trick.ledSuit;
    const callOptions: Array<{ callTrump: boolean; scope: TrumpScope }> = canTrumpThisCard
      ? [{ callTrump: true, scope: 'deal' }]
      : [{ callTrump: false, scope: 'trick' }];

    for (const opt of callOptions) {
      const simPlays = [...trick.plays, { playerId, card }];
      const simLedSuit = trick.ledSuit!;
      const simTrumpSuit = opt.callTrump ? card.suit : trick.trumpSuit;
      const winningPlay = resolveTrickWinner(simPlays, simLedSuit, simTrumpSuit);
      const winnerTeam = state.players[winningPlay.playerId].team;
      const tensInTrick = tensAlreadyOnTable + (isTen ? 1 : 0);
      const isBoss = isHighestRemainingInSuit(state, playerId, card);

      let score = tinyTiebreak;

      if (winningPlay.playerId === playerId) {
        const overtakingPartner = currentWinningTeam === myTeam;
        score += 75 + 140 * tensInTrick;

        if (overtakingPartner && !opt.callTrump) {
          if (isLastPlayer || partnerGuaranteed) {
            // Never waste an existing trump overtaking a partner who already holds the strongest/winning card
            score -= 140 + rank;
          } else if (ledTenUncaught && currentWinningRank <= 12 && (isBoss || rank >= 12)) {
            // Partner is winning with a vulnerable card while 10 is uncaught and an enemy still acts
            score += isBoss ? 45 : 15;
          } else {
            // Save high cards when partner already holds a safe trick or 10 is already caught
            score -= 65 + rank * 1.4;
          }
        } else if (!overtakingPartner && enemyPlayedInTrick && ledTenUncaught) {
          // 3. Guard uncaught 10 when an opponent played in this trick
          score += 95;
          if (!isLastPlayer) {
            // Guide with a higher card (> 10 or boss) so the remaining opponent cannot steal the 10
            if (isBoss) {
              score += 36;
            } else if (rank >= 11) {
              score += 16 + rank * 1.1;
            } else {
              score -= 10;
            }
          } else {
            // Last seat: win efficiently without wasting Ace if Jack/Queen wins
            score -= rank * 0.9;
          }
        } else {
          // Win efficiently with lowest winning card
          score -= rank * 0.9;
        }
      } else if (winnerTeam === myTeam) {
        // Partner is currently winning
        score += 32 + 55 * tensInTrick;

        if (isTen) {
          // Give partner the 10 when partner played the strongest card or holds a guaranteed win
          if (partnerGuaranteed) {
            score += 220 + (card.suit !== simLedSuit ? (13 - suitCounts[card.suit]) * 1.5 : 0);
          } else {
            score -= 240;
          }
        } else if (
          !isLastPlayer &&
          enemyPlayedInTrick &&
          ledTenUncaught &&
          card.suit === simLedSuit &&
          currentWinningRank <= 12 &&
          rank > currentWinningRank &&
          isBoss
        ) {
          // Protect partner's mid-card lead if an enemy acts after us and 10 is still uncaught
          score += 26;
        } else {
          // Save high cards when partner already holds the trick
          score -= rank * 1.4;
        }
      } else {
        // Enemy is winning the trick
        score += -95 * tensInTrick;
        if (isTen) {
          score -= 320;
        } else if (
          currentWinningTeam !== myTeam &&
          card.suit === simLedSuit &&
          ledTenUncaught &&
          rank > currentWinningRank
        ) {
          // Prefer higher cards over weak ones if unable to trump
          score += 10;
        } else {
          // Shed lowest card; if void and not trumping, prefer shedding from shortest suit to open more voids
          score -= rank * 2.2;
          if (card.suit !== simLedSuit && !opt.callTrump) {
            score += (13 - suitCounts[card.suit]) * 4;
          }
        }
      }

      // 4. Choosing trump when void: pick the suit with the most cards or highest cards!
      if (opt.callTrump) {
        if (bestTrumpSuit && card.suit === bestTrumpSuit) {
          const trumpSuitStrength = getSuitTrumpScore(player.hand, card.suit);
          score += 140 + trumpSuitStrength * 0.35 + 90 * tensAlreadyOnTable;
          // Inside the best trump suit, keep high trump masters (A/K) for later by cutting with the lowest non-10 card
          if (isTen && suitCounts[card.suit] > 1) {
            score -= 60;
          } else if (isTen) {
            score -= 30;
          } else {
            score += (15 - rank) * 1.6;
          }
        } else {
          // Strongly discourage setting trump on a weak/secondary suit when a better suit exists
          score -= 180;
          if (isTen) {
            score -= 120;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMove = {
          cardId: card.id,
          callTrump: opt.callTrump,
          trumpScope: opt.scope,
        };
      }
    }
  }

  return bestMove;
}
