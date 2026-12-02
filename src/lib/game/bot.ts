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

export function chooseBotMove(state: GameState, playerId: number): BotMove | null {
  const legal = getLegalCards(state, playerId);
  if (legal.length === 0) return null;

  const player = state.players[playerId];
  const trick = getEffectiveTrick(state);
  const isLeading = trick.plays.length === 0;
  const isLastPlayer = trick.plays.length === 3;
  const mayCallTrump = canCallTrump(state, playerId);
  const myTeam = player.team;

  const suitCounts: Record<Suit, number> = { S: 0, H: 0, D: 0, C: 0 };
  for (const c of player.hand) {
    suitCounts[c.suit] += 1;
  }

  const tensAlreadyOnTable = trick.plays.filter((p) => p.card.rank === '10').length;

  let bestMove: BotMove = {
    cardId: legal[0].id,
    callTrump: false,
    trumpScope: 'trick',
  };
  let bestScore = -Infinity;

  for (const card of legal) {
    const rank = RANK_VALUE[card.rank];
    const isTen = card.rank === '10';
    const jitter = (Math.random() - 0.5) * 5; // ±2.5

    if (isLeading) {
      let score =
        suitCounts[card.suit] * 2.2 +
        rank * 0.8 +
        (isTen ? -26 : 0) +
        jitter;
      if (state.dealTrump && card.suit === state.dealTrump) {
        score -= 4;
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
      ? [
          { callTrump: false, scope: 'trick' },
          {
            callTrump: true,
            scope: suitCounts[card.suit] >= 4 ? 'deal' : 'trick',
          },
        ]
      : [{ callTrump: false, scope: 'trick' }];

    for (const opt of callOptions) {
      const simPlays = [...trick.plays, { playerId, card }];
      const simLedSuit = trick.ledSuit!;
      const simTrumpSuit = opt.callTrump ? card.suit : trick.trumpSuit;
      const winningPlay = resolveTrickWinner(simPlays, simLedSuit, simTrumpSuit);
      const winnerTeam = state.players[winningPlay.playerId].team;
      const tensInTrick = tensAlreadyOnTable + (isTen ? 1 : 0);

      let score = 0;
      if (winningPlay.playerId === playerId) {
        score += 55 + 85 * tensInTrick - 0.7 * rank;
      } else if (winnerTeam === myTeam) {
        score += 26 + 35 * tensInTrick - 0.9 * rank + (isTen ? -45 : 0);
      } else {
        score += -75 * tensInTrick - 0.6 * rank + (isTen ? -130 : 0);
      }

      if (opt.callTrump) {
        const shouldCallCondition =
          tensAlreadyOnTable > 0 || isLastPlayer || rank <= 11;
        if (shouldCallCondition) {
          score += 45 + 80 * tensAlreadyOnTable;
        } else {
          score -= 40;
        }
      }

      score += jitter;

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
