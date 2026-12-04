import { Card, RANK_VALUE, Suit, createDeck, shuffleDeck, sortHand } from './cards';

export interface CardPlay {
  playerId: number;
  card: Card;
}

export type TrumpScope = 'trick' | 'deal';

export interface TrickState {
  leader: number;
  plays: CardPlay[];
  ledSuit: Suit | null;
  trumpSuit: Suit | null;
  trumpSource: TrumpScope | null;
  trumpCaller: number | null;
  complete: boolean;
  winner: number | null;
}

export interface PlayerState {
  id: number;
  name: string;
  team: number;
  isBot: boolean;
  hand: Card[];
  handCount?: number;
  won: Card[];
  wonCount?: number;
  dawl?: number;
  phit?: number;
}

export interface TeamState {
  id: number;
  name: string;
  tens: number;
  cards: number;
  tricks: number;
  phit?: number;
  tensCards: Card[];
}

export type ResultKind = 'chhukawt' | 'tens' | 'cards' | 'draw';

export interface GameResult {
  tens: [number, number];
  cards: [number, number];
  trickNumber: number;
  kind: ResultKind;
  winnerTeam: number | null;
}

export interface GameState {
  phase: 'playing' | 'over';
  settings: {
    trumpCalls: boolean;
  };
  players: PlayerState[];
  teams: [TeamState, TeamState];
  trick: TrickState;
  turn: number;
  trickNumber: number;
  dealTrump: Suit | null;
  firstSuitByPlayer?: [Suit | null, Suit | null, Suit | null, Suit | null];
  firstLeadSuitByPlayer?: [Suit | null, Suit | null, Suit | null, Suit | null];
  voidSuitsByPlayer?: [Suit[], Suit[], Suit[], Suit[]];
  result: GameResult | null;
}

export interface CreateGameOptions {
  names?: string[];
  bots?: [boolean, boolean, boolean, boolean];
  trumpCalls?: boolean;
}

export interface PlayCardOptions {
  callTrump?: boolean;
  trumpScope?: TrumpScope;
}

export const SEAT_LABELS = ['South', 'East', 'North', 'West'] as const;
export const BOT_DEFAULT_NAMES = ['Player', 'Bot-1', 'Bot-2', 'Bot-3'] as const;

export function getPlayerDawl(player: PlayerState): number {
  if (typeof player.dawl === 'number') return player.dawl;
  return player.won.filter((c) => c.rank === '10').length;
}

export function getPlayerPhit(player: PlayerState): number {
  if (typeof player.phit === 'number') return player.phit;
  let count = 0;
  for (let i = 0; i < player.won.length; i += 4) {
    const trickCards = player.won.slice(i, i + 4);
    if (trickCards.length === 4 && !trickCards.some((c) => c.rank === '10')) {
      count += 1;
    }
  }
  return count;
}

export function getTeamDawl(team: TeamState): number {
  return team.tens;
}

export function getTeamPhit(team: TeamState): number {
  if (typeof team.phit === 'number') return team.phit;
  return Math.max(0, team.tricks - team.tens);
}

export function createGame(options: CreateGameOptions = {}): GameState {
  const bots: [boolean, boolean, boolean, boolean] = options.bots ?? [
    false,
    false,
    false,
    false,
  ];
  const trumpCalls = options.trumpCalls ?? true;
  const anyBots = bots.some(Boolean);

  const deck = shuffleDeck(createDeck());
  const hands: Card[][] = [[], [], [], []];
  deck.forEach((card, index) => {
    hands[index % 4].push(card);
  });

  const players: PlayerState[] = [0, 1, 2, 3].map((id) => {
    const rawName = options.names?.[id]?.trim();
    const fallback = anyBots ? BOT_DEFAULT_NAMES[id] : SEAT_LABELS[id];
    return {
      id,
      name: rawName && rawName.length > 0 ? rawName.slice(0, 18) : fallback,
      team: id % 2,
      isBot: Boolean(bots[id]),
      hand: sortHand(hands[id]),
      won: [],
      dawl: 0,
      phit: 0,
    };
  });

  const teams: [TeamState, TeamState] = [
    { id: 0, name: 'Team A', tens: 0, cards: 0, tricks: 0, phit: 0, tensCards: [] },
    { id: 1, name: 'Team B', tens: 0, cards: 0, tricks: 0, phit: 0, tensCards: [] },
  ];

  return {
    phase: 'playing',
    settings: { trumpCalls },
    players,
    teams,
    trick: {
      leader: 0,
      plays: [],
      ledSuit: null,
      trumpSuit: null,
      trumpSource: null,
      trumpCaller: null,
      complete: false,
      winner: null,
    },
    turn: 0,
    trickNumber: 1,
    dealTrump: null,
    firstSuitByPlayer: [null, null, null, null],
    firstLeadSuitByPlayer: [null, null, null, null],
    voidSuitsByPlayer: [[], [], [], []],
    result: null,
  };
}

export function getEffectiveTrick(state: GameState): TrickState {
  if (!state.trick.complete) {
    return state.trick;
  }
  return {
    leader: state.turn,
    plays: [],
    ledSuit: null,
    trumpSuit: state.dealTrump,
    trumpSource: state.dealTrump ? 'deal' : null,
    trumpCaller: null,
    complete: false,
    winner: null,
  };
}

export function getLegalCards(state: GameState, playerId: number): Card[] {
  if (state.phase !== 'playing' || state.turn !== playerId) {
    return [];
  }
  const player = state.players[playerId];
  if (!player) return [];

  const trick = getEffectiveTrick(state);
  if (!trick.ledSuit || trick.plays.length === 0) {
    return player.hand;
  }

  const matching = player.hand.filter((c) => c.suit === trick.ledSuit);
  return matching.length > 0 ? matching : player.hand;
}

export function isCardLegal(state: GameState, playerId: number, cardId: string): boolean {
  return getLegalCards(state, playerId).some((c) => c.id === cardId);
}

export function isVoidInLedSuit(state: GameState, playerId: number): boolean {
  const trick = getEffectiveTrick(state);
  if (!trick.ledSuit || trick.plays.length === 0) return false;
  const player = state.players[playerId];
  if (!player) return false;
  return !player.hand.some((c) => c.suit === trick.ledSuit);
}

export function canCallTrump(state: GameState, playerId: number): boolean {
  if (state.phase !== 'playing' || state.turn !== playerId) return false;
  if (!state.settings.trumpCalls) return false;
  if (state.dealTrump !== null) return false;

  const trick = getEffectiveTrick(state);
  if (trick.trumpSuit !== null) return false;
  if (!trick.ledSuit || trick.plays.length === 0) return false;

  return isVoidInLedSuit(state, playerId);
}

export function resolveTrickWinner(
  plays: CardPlay[],
  ledSuit: Suit,
  trumpSuit: Suit | null,
): CardPlay {
  const trumps = trumpSuit
    ? plays.filter((p) => p.card.suit === trumpSuit)
    : [];
  const pool =
    trumps.length > 0 ? trumps : plays.filter((p) => p.card.suit === ledSuit);

  let best = pool[0];
  for (let i = 1; i < pool.length; i++) {
    if (RANK_VALUE[pool[i].card.rank] > RANK_VALUE[best.card.rank]) {
      best = pool[i];
    }
  }
  return best;
}

function cloneGameState(state: GameState): GameState {
  return {
    phase: state.phase,
    settings: { ...state.settings },
    players: state.players.map((p) => ({
      ...p,
      hand: [...p.hand],
      won: [...p.won],
    })),
    teams: [
      { ...state.teams[0], tensCards: [...state.teams[0].tensCards] },
      { ...state.teams[1], tensCards: [...state.teams[1].tensCards] },
    ],
    trick: {
      ...state.trick,
      plays: [...state.trick.plays],
    },
    turn: state.turn,
    trickNumber: state.trickNumber,
    dealTrump: state.dealTrump,
    firstSuitByPlayer: state.firstSuitByPlayer
      ? ([...state.firstSuitByPlayer] as [Suit | null, Suit | null, Suit | null, Suit | null])
      : [null, null, null, null],
    firstLeadSuitByPlayer: state.firstLeadSuitByPlayer
      ? ([...state.firstLeadSuitByPlayer] as [Suit | null, Suit | null, Suit | null, Suit | null])
      : [null, null, null, null],
    voidSuitsByPlayer: state.voidSuitsByPlayer
      ? ([
          [...state.voidSuitsByPlayer[0]],
          [...state.voidSuitsByPlayer[1]],
          [...state.voidSuitsByPlayer[2]],
          [...state.voidSuitsByPlayer[3]],
        ] as [Suit[], Suit[], Suit[], Suit[]])
      : [[], [], [], []],
    result: state.result ? { ...state.result, tens: [...state.result.tens], cards: [...state.result.cards] } : null,
  };
}

function checkGameResult(
  teams: [TeamState, TeamState],
  trickNumber: number,
): GameResult | null {
  const tensTuple: [number, number] = [teams[0].tens, teams[1].tens];
  const cardsTuple: [number, number] = [teams[0].cards, teams[1].cards];
  const totalTensCaptured = teams[0].tens + teams[1].tens;

  // The deal cannot finish until all four 10s have been captured
  if (totalTensCaptured < 4 && trickNumber < 13) {
    return null;
  }

  const chhukawtTeam = teams.find((t) => t.tens === 4);
  if (chhukawtTeam) {
    return {
      tens: tensTuple,
      cards: cardsTuple,
      trickNumber,
      kind: 'chhukawt',
      winnerTeam: chhukawtTeam.id,
    };
  }

  if (totalTensCaptured >= 4 && teams[0].tens !== teams[1].tens) {
    return {
      tens: tensTuple,
      cards: cardsTuple,
      trickNumber,
      kind: 'tens',
      winnerTeam: teams[0].tens > teams[1].tens ? 0 : 1,
    };
  }

  if (trickNumber >= 13) {
    if (teams[0].tens !== teams[1].tens) {
      return {
        tens: tensTuple,
        cards: cardsTuple,
        trickNumber,
        kind: 'tens',
        winnerTeam: teams[0].tens > teams[1].tens ? 0 : 1,
      };
    }
    if (teams[0].cards !== teams[1].cards) {
      return {
        tens: tensTuple,
        cards: cardsTuple,
        trickNumber,
        kind: 'cards',
        winnerTeam: teams[0].cards > teams[1].cards ? 0 : 1,
      };
    }
    return {
      tens: tensTuple,
      cards: cardsTuple,
      trickNumber,
      kind: 'draw',
      winnerTeam: null,
    };
  }

  return null;
}

export function playCard(
  state: GameState,
  playerId: number,
  cardId: string,
  options: PlayCardOptions = {},
): GameState {
  if (state.phase !== 'playing') return state;
  if (playerId !== state.turn) return state;

  const player = state.players[playerId];
  if (!player) return state;

  const cardIndex = player.hand.findIndex((c) => c.id === cardId);
  if (cardIndex === -1) return state;
  const card = player.hand[cardIndex];

  const effectiveTrick = getEffectiveTrick(state);
  if (effectiveTrick.ledSuit && effectiveTrick.plays.length > 0) {
    const hasLedSuit = player.hand.some((c) => c.suit === effectiveTrick.ledSuit);
    if (hasLedSuit && card.suit !== effectiveTrick.ledSuit) {
      return state;
    }
  }

  const next = cloneGameState(state);

  if (next.trick.complete) {
    next.trickNumber += 1;
    next.trick = {
      leader: playerId,
      plays: [],
      ledSuit: null,
      trumpSuit: next.dealTrump,
      trumpSource: next.dealTrump ? 'deal' : null,
      trumpCaller: null,
      complete: false,
      winner: null,
    };
  }

  const nextPlayer = next.players[playerId];
  nextPlayer.hand.splice(cardIndex, 1);

  if (!next.firstSuitByPlayer) {
    next.firstSuitByPlayer = [null, null, null, null];
  }
  if (next.firstSuitByPlayer[playerId] === null) {
    next.firstSuitByPlayer[playerId] = card.suit;
  }

  if (next.trick.plays.length === 0) {
    next.trick.ledSuit = card.suit;
    if (!next.firstLeadSuitByPlayer) {
      next.firstLeadSuitByPlayer = [null, null, null, null];
    }
    if (next.firstLeadSuitByPlayer[playerId] === null) {
      next.firstLeadSuitByPlayer[playerId] = card.suit;
    }
  }

  const voidInLed =
    next.trick.ledSuit !== null &&
    card.suit !== next.trick.ledSuit &&
    next.trick.plays.length > 0;

  if (voidInLed && next.trick.ledSuit) {
    if (!next.voidSuitsByPlayer) {
      next.voidSuitsByPlayer = [[], [], [], []];
    }
    if (!next.voidSuitsByPlayer[playerId].includes(next.trick.ledSuit)) {
      next.voidSuitsByPlayer[playerId].push(next.trick.ledSuit);
    }
  }

  if (
    next.settings.trumpCalls &&
    next.dealTrump === null &&
    next.trick.trumpSuit === null &&
    voidInLed
  ) {
    next.trick.trumpSuit = card.suit;
    next.trick.trumpSource = 'deal';
    next.trick.trumpCaller = playerId;
    next.dealTrump = card.suit;
  }

  next.trick.plays.push({ playerId, card });

  if (next.trick.plays.length < 4) {
    next.turn = (playerId + 1) % 4;
    return next;
  }

  const winningPlay = resolveTrickWinner(
    next.trick.plays,
    next.trick.ledSuit!,
    next.trick.trumpSuit,
  );
  const winnerId = winningPlay.playerId;

  next.trick.complete = true;
  next.trick.winner = winnerId;

  const wonCards = next.trick.plays.map((p) => p.card);
  next.players[winnerId].won.push(...wonCards);

  const tensInTrick = wonCards.filter((c) => c.rank === '10');
  const phitIncrement = tensInTrick.length === 0 ? 1 : 0;

  next.players[winnerId].dawl =
    (next.players[winnerId].dawl ?? 0) + tensInTrick.length;
  next.players[winnerId].phit =
    (next.players[winnerId].phit ?? 0) + phitIncrement;

  const winnerTeamId = next.players[winnerId].team;
  const winnerTeam = next.teams[winnerTeamId];
  winnerTeam.cards += 4;
  winnerTeam.tricks += 1;
  winnerTeam.phit = (winnerTeam.phit ?? 0) + phitIncrement;

  if (tensInTrick.length > 0) {
    winnerTeam.tens += tensInTrick.length;
    winnerTeam.tensCards.push(...tensInTrick);
  }

  const result = checkGameResult(next.teams, next.trickNumber);
  if (result) {
    next.phase = 'over';
    next.result = result;
  } else {
    next.turn = winnerId;
  }

  return next;
}
