import {
  BOARD_SPACES,
  BUSINESS_SPACES,
  CONNECTABLE_ROUTES,
  DISTRICT_META,
  getDistrictBusinessIndices,
} from './board';
import { buildShuffledDeck } from './cards';
import { CHARACTERS } from './characters';
import { ROUND_HEADLINES, SECRET_OBJECTIVES, STORY_CROSSROADS_EVENTS } from './story';
import {
  ActionCard,
  BusinessState,
  CharacterId,
  GameLogEntry,
  GameState,
  PlayerInsightReport,
  PlayerState,
} from './types';

function pushLog(
  state: GameState,
  actorName: string,
  text: string,
  type: GameLogEntry['type'],
  insight?: string
) {
  state.logs.unshift({
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    round: state.round,
    timestamp: Date.now(),
    actorName,
    text,
    type,
    insight,
  });
  if (state.logs.length > 50) state.logs.length = 50;
}

function drawCardFromDeck(state: GameState): ActionCard | null {
  if (state.actionDeck.length === 0) {
    if (state.discardPile.length === 0) return null;
    state.actionDeck = [...state.discardPile];
    state.discardPile = [];
    for (let i = state.actionDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.actionDeck[i], state.actionDeck[j]] = [state.actionDeck[j], state.actionDeck[i]];
    }
  }
  return state.actionDeck.pop() ?? null;
}

export function createInitialGameState(roomId: string): GameState {
  const businesses: Record<number, BusinessState> = {};
  for (const space of BUSINESS_SPACES) {
    businesses[space.index] = {
      spaceIndex: space.index,
      ownerId: null,
      level: 1,
      disruptedUntilRound: 0,
    };
  }

  return {
    roomId,
    phase: 'lobby',
    round: 1,
    maxRounds: 10,
    currentTurnIndex: 0,
    turnPhase: 'roll',
    lastDice: null,
    currentHeadline: ROUND_HEADLINES[0],
    cityTreasury: 1500,
    festivalActiveUntilRound: 0,
    players: [],
    businesses,
    routes: [],
    actionDeck: buildShuffledDeck(),
    discardPile: [],
    pendingDecision: null,
    logs: [],
    chat: [],
    winnerId: null,
    winReason: null,
    insightsReport: null,
  };
}

export function createPlayer(
  id: string,
  sessionToken: string,
  name: string,
  characterId: CharacterId,
  isBot = false
): PlayerState {
  return {
    id,
    sessionToken,
    name,
    characterId,
    isBot,
    connected: true,
    ready: isBot,
    position: 0,
    cash: 5500,
    influence: 1,
    hand: [],
    secretObjective: null,
    objectiveCompleted: false,
    inRestructuring: false,
    stats: {
      rentCollected: 0,
      rentPaid: 0,
      businessesBought: 0,
      routesConnected: 0,
      cardsPlayed: 0,
      dealsCompleted: 0,
    },
  };
}

export function startGame(state: GameState): GameState {
  if (state.players.length < 2) {
    throw new Error('At least 2 players are required to start.');
  }
  state.phase = 'playing';
  state.round = 1;
  state.currentTurnIndex = 0;
  state.turnPhase = 'roll';
  state.routes = [];
  state.actionDeck = buildShuffledDeck();
  state.discardPile = [];
  state.currentHeadline = ROUND_HEADLINES[Math.floor(Math.random() * ROUND_HEADLINES.length)];

  const shuffledObjs = [...SECRET_OBJECTIVES].sort(() => Math.random() - 0.5);

  state.players.forEach((p, idx) => {
    p.position = 0;
    p.cash = 5500;
    p.influence = 1;
    p.hand = [];
    p.secretObjective = shuffledObjs[idx % shuffledObjs.length];
    p.objectiveCompleted = false;
    const initialCards = p.characterId === 'kabir' ? 3 : 2;
    for (let i = 0; i < initialCards; i++) {
      const card = drawCardFromDeck(state);
      if (card) p.hand.push(card);
    }
  });

  pushLog(
    state,
    'Jugaad Junction',
    `Round 1 Headline: ${state.currentHeadline.headline} (${state.currentHeadline.effectText})`,
    'story'
  );
  return state;
}

export function getBusinessPurchaseCost(player: PlayerState, spaceIndex: number): number {
  const space = BOARD_SPACES[spaceIndex];
  const base = space.cost ?? 0;
  if (
    player.characterId === 'meera' &&
    (space.category === 'Textiles & Handicrafts' || space.category === 'Heritage & Culture')
  ) {
    return Math.round(base * 0.85);
  }
  return base;
}

export function getBusinessUpgradeCost(player: PlayerState, spaceIndex: number): number {
  const space = BOARD_SPACES[spaceIndex];
  return Math.round((space.cost ?? 1400) * 0.5);
}

export function getOwnerDistrictCount(
  state: GameState,
  ownerId: string,
  spaceIndex: number
): number {
  const space = BOARD_SPACES[spaceIndex];
  const indices = getDistrictBusinessIndices(space.district);
  return indices.filter((idx) => state.businesses[idx]?.ownerId === ownerId).length;
}

export function isSpaceConnected(state: GameState, spaceIndex: number, ownerId: string): boolean {
  return state.routes.some(
    (r) => r.ownerId === ownerId && (r.fromIndex === spaceIndex || r.toIndex === spaceIndex)
  );
}

export function calculateRent(state: GameState, spaceIndex: number): number {
  const space = BOARD_SPACES[spaceIndex];
  const biz = state.businesses[spaceIndex];
  if (!biz || !biz.ownerId) return 0;

  const owner = state.players.find((p) => p.id === biz.ownerId);
  if (!owner) return 0;

  let rent = space.baseRent ?? 240;
  if (biz.level === 2) rent = Math.round(rent * 1.5);

  // Regional matching bonus (+40% for 2+ in same region)
  const ownedInRegion = getOwnerDistrictCount(state, owner.id, spaceIndex);
  if (ownedInRegion >= 2) {
    rent = Math.round(rent * 1.4);
  }

  // Connected route bonus (+40%)
  if (isSpaceConnected(state, spaceIndex, owner.id)) {
    rent = Math.round(rent * 1.4);
  }

  // Character abilities
  if (owner.characterId === 'aarav' && space.category === 'Transport & Logistics') {
    rent = Math.round(rent * 1.2);
  }
  if (
    owner.characterId === 'kabir' &&
    (space.category === 'Hotels & Markets' || space.category === 'Tea & Food')
  ) {
    rent += 200;
  }

  // Round Headline effects
  const hl = state.currentHeadline.effectCode;
  if (
    (hl === 'festival_sale' || state.festivalActiveUntilRound >= state.round) &&
    (space.category === 'Hotels & Markets' || space.category === 'Tea & Food')
  ) {
    rent = Math.round(rent * 1.4);
  }
  if (hl === 'power_spike' && space.category === 'Technology & Energy') {
    rent = Math.round(rent * 1.4);
  }
  if (hl === 'heritage_revival' && space.category === 'Heritage & Culture') {
    rent = Math.round(rent * 1.4);
  }
  if (hl === 'late_monsoon' && space.district === 'west_coast' && space.type !== 'port') {
    rent = Math.round(rent * 0.75);
  }

  // Action card disruption
  if (biz.disruptedUntilRound >= state.round) {
    rent = Math.round(rent * 0.6);
  }

  return rent;
}

export function computeNetWorth(state: GameState, player: PlayerState): number {
  let assetValue = 0;
  for (const biz of Object.values(state.businesses)) {
    if (biz.ownerId === player.id) {
      const base = BOARD_SPACES[biz.spaceIndex].cost ?? 0;
      assetValue += biz.level === 2 ? Math.round(base * 1.5) : base;
    }
  }
  return player.cash + assetValue + player.stats.routesConnected * 400;
}

function checkSecretObjective(state: GameState, player: PlayerState) {
  if (!player.secretObjective || player.objectiveCompleted) return;
  const obj = player.secretObjective;
  const ownedSpaces = Object.values(state.businesses)
    .filter((b) => b.ownerId === player.id)
    .map((b) => BOARD_SPACES[b.spaceIndex]);

  let done = false;
  if (obj.checkType === 'golden_quadrilateral') {
    done = player.stats.routesConnected >= 3;
  } else if (obj.checkType === 'silicon_corridor') {
    done = ownedSpaces.filter((s) => s.category === 'Technology & Energy').length >= 2;
  } else if (obj.checkType === 'sea_lanes') {
    done = ownedSpaces.filter((s) => s.type === 'port').length >= 2;
  } else if (obj.checkType === 'textile_trail') {
    done = ownedSpaces.filter((s) => s.category === 'Textiles & Handicrafts').length >= 3;
  } else if (obj.checkType === 'heritage_route') {
    done = ownedSpaces.filter((s) => s.type === 'heritage').length >= 2;
  }

  if (done) {
    player.objectiveCompleted = true;
    player.cash += obj.rewardCash;
    player.influence += obj.rewardInfluence;
    pushLog(
      state,
      player.name,
      `Completed Secret Objective "${obj.title}"! (+₹${obj.rewardCash}, +${obj.rewardInfluence}★)`,
      'story'
    );
  }
}

export function getAvailableRoutesForPlayer(state: GameState, playerId: string) {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return [];
  const discount =
    (player.characterId === 'aarav' ? 150 : 0) +
    (state.currentHeadline.effectCode === 'highway_expansion' ? 200 : 0);

  return CONNECTABLE_ROUTES.filter((r) => {
    const alreadyBuilt = state.routes.some(
      (built) => built.fromIndex === r.fromIndex && built.toIndex === r.toIndex
    );
    if (alreadyBuilt) return false;
    const ownsFrom = state.businesses[r.fromIndex]?.ownerId === playerId;
    const ownsTo = state.businesses[r.toIndex]?.ownerId === playerId;
    return ownsFrom || ownsTo;
  }).map((r) => ({
    ...r,
    cost: Math.max(150, r.cost - discount),
  }));
}

export function connectRoute(
  state: GameState,
  playerId: string,
  fromIndex: number,
  toIndex: number
): GameState {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new Error('Player not found.');
  const available = getAvailableRoutesForPlayer(state, playerId);
  const route = available.find((r) => r.fromIndex === fromIndex && r.toIndex === toIndex);
  if (!route) throw new Error('Route not available to connect.');
  if (player.cash < route.cost) throw new Error('Insufficient cash to connect route.');

  player.cash -= route.cost;
  player.stats.routesConnected += 1;
  player.influence += 1;

  const s1 = BOARD_SPACES[fromIndex];
  const s2 = BOARD_SPACES[toIndex];
  const isPortToRail =
    (s1.type === 'port' && s2.type === 'railway') ||
    (s1.type === 'railway' && s2.type === 'port');

  state.routes.push({
    id: `rt_${fromIndex}_${toIndex}`,
    fromIndex,
    toIndex,
    ownerId: playerId,
    isPortToRail,
  });

  if (player.characterId === 'meera') player.cash += 200;

  let bonusMsg = '';
  if (isPortToRail) {
    const tradeBonus = player.characterId === 'kavya' ? 750 : 500;
    player.cash += tradeBonus;
    player.influence += 2;
    bonusMsg = ` Port-to-Railway Trade Bonus (+₹${tradeBonus}, +2★)!`;
  }

  pushLog(
    state,
    player.name,
    `Connected route: ${route.label} for ₹${route.cost} (+1★).${bonusMsg}`,
    'route',
    'Connected cities earn +40% higher business income!'
  );
  checkSecretObjective(state, player);
  return state;
}

function checkRestructuring(state: GameState, player: PlayerState) {
  if (player.cash < 0) {
    const rescue = Math.max(600, Math.abs(player.cash) + 500);
    player.cash += rescue;
    player.inRestructuring = true;
    pushLog(
      state,
      player.name,
      `Received ₹${rescue} community micro-support to keep trading!`,
      'finance'
    );
  }
}

function handleStartPass(state: GameState, player: PlayerState) {
  const ownedCount = Object.values(state.businesses).filter((b) => b.ownerId === player.id).length;
  const income = 1500 + ownedCount * 150;
  player.cash += income;
  pushLog(
    state,
    player.name,
    `Passed Jugaad Central! Collected ₹1,500 + ₹${ownedCount * 150} business income.`,
    'finance'
  );
}

function handleLanding(state: GameState, player: PlayerState) {
  const space = BOARD_SPACES[player.position];

  if (space.type === 'start') {
    player.cash += 400;
    pushLog(state, player.name, 'Landed on Jugaad Central (+₹400 bonus).', 'finance');
    state.turnPhase = 'action_or_end';
    return;
  }

  if (space.type === 'event') {
    if (space.index === 5 || space.index === 19) {
      const card = drawCardFromDeck(state);
      if (card) player.hand.push(card);
      pushLog(
        state,
        player.name,
        `Stopped at ${space.name} & drew ${card ? `"${card.name}"` : 'an Action Card'}.`,
        'card'
      );
      state.turnPhase = 'action_or_end';
    } else {
      const ev =
        STORY_CROSSROADS_EVENTS[Math.floor(Math.random() * STORY_CROSSROADS_EVENTS.length)];
      state.pendingDecision = {
        type: 'ledger_event',
        playerId: player.id,
        spaceIndex: space.index,
        event: ev,
        message: ev.title,
      };
      state.turnPhase = 'decision';
    }
    return;
  }

  if (space.type === 'junction') {
    for (const p of state.players) {
      if (p.characterId === 'kavya') p.cash += 250;
    }
    if (space.index === 24) {
      state.festivalActiveUntilRound = state.round + 1;
      player.cash += 500;
      pushLog(
        state,
        player.name,
        'Mela Grounds Junction! +₹500 & Markets/Food boosted +40% for 1 round!',
        'story'
      );
      state.turnPhase = 'action_or_end';
    } else {
      player.cash += 400;
      const routes = getAvailableRoutesForPlayer(state, player.id);
      if (routes.length > 0) {
        state.pendingDecision = {
          type: 'connect_route',
          playerId: player.id,
          spaceIndex: space.index,
          routeOptions: routes.slice(0, 3),
          message: 'Freight Junction (+₹400)! Connect a Trade Route now?',
        };
        state.turnPhase = 'decision';
      } else {
        pushLog(state, player.name, 'Stopped at Freight Junction (+₹400).', 'finance');
        state.turnPhase = 'action_or_end';
      }
    }
    return;
  }

  // Acquirable business / railway / port / market / heritage
  const biz = state.businesses[space.index];
  if (!biz) {
    state.turnPhase = 'action_or_end';
    return;
  }

  if (!biz.ownerId) {
    state.pendingDecision = {
      type: 'buy_or_skip',
      playerId: player.id,
      spaceIndex: space.index,
      message: `Acquire ${space.name} (${space.city}) for ₹${getBusinessPurchaseCost(
        player,
        space.index
      )}?`,
    };
    state.turnPhase = 'decision';
  } else if (biz.ownerId === player.id) {
    if (biz.level === 1) {
      state.pendingDecision = {
        type: 'buy_or_skip',
        playerId: player.id,
        spaceIndex: space.index,
        message: `Expand ${space.name} (+50% income) for ₹${getBusinessUpgradeCost(
          player,
          space.index
        )}?`,
      };
      state.turnPhase = 'decision';
    } else {
      pushLog(state, player.name, `Visited expanded ${space.name}.`, 'move');
      state.turnPhase = 'action_or_end';
    }
  } else {
    const owner = state.players.find((p) => p.id === biz.ownerId)!;
    const rent = calculateRent(state, space.index);
    player.cash -= rent;
    player.stats.rentPaid += rent;
    owner.cash += rent;
    owner.stats.rentCollected += rent;
    if (
      state.currentHeadline.effectCode === 'heritage_revival' &&
      space.type === 'heritage'
    ) {
      owner.influence += 1;
    }
    pushLog(
      state,
      player.name,
      `Paid ₹${rent} to ${owner.name} at ${space.name}.`,
      'finance',
      space.financialTip
    );
    checkRestructuring(state, player);
    state.turnPhase = 'action_or_end';
  }
}

export function rollAndMove(state: GameState, playerId: string): GameState {
  const current = state.players[state.currentTurnIndex];
  if (!current || current.id !== playerId) throw new Error('Not your turn.');
  if (state.turnPhase !== 'roll') throw new Error('Already rolled this turn.');

  const d1 = Math.floor(Math.random() * 6) + 1;
  state.lastDice = [d1, 0];
  const oldPos = current.position;
  const newPos = (oldPos + d1) % BOARD_SPACES.length;

  if (oldPos + d1 >= BOARD_SPACES.length) {
    handleStartPass(state, current);
  }

  current.position = newPos;
  const landed = BOARD_SPACES[newPos];
  pushLog(state, current.name, `Rolled ${d1} → ${landed.name} (${landed.city}).`, 'move');
  handleLanding(state, current);
  return state;
}

export function resolvePendingChoice(
  state: GameState,
  playerId: string,
  choiceId: string,
  targetSpaceIndex?: number
): GameState {
  const decision = state.pendingDecision;
  if (!decision || decision.playerId !== playerId) {
    throw new Error('No matching pending decision.');
  }
  const player = state.players.find((p) => p.id === playerId)!;

  if (decision.type === 'buy_or_skip' && decision.spaceIndex !== undefined) {
    const space = BOARD_SPACES[decision.spaceIndex];
    const biz = state.businesses[decision.spaceIndex];

    if (choiceId === 'buy' && !biz.ownerId) {
      const cost = getBusinessPurchaseCost(player, space.index);
      if (player.cash < cost) throw new Error('Insufficient cash.');
      player.cash -= cost;
      biz.ownerId = player.id;
      biz.level = 1;
      player.stats.businessesBought += 1;
      player.influence += 1;

      const count = getOwnerDistrictCount(state, player.id, space.index);
      const bonusMsg = count >= 2 ? ' Regional Match unlocked (+40% income)!' : '';
      pushLog(
        state,
        player.name,
        `Acquired ${space.name} (${space.city}) for ₹${cost}.${bonusMsg}`,
        'finance',
        space.financialTip
      );
      checkSecretObjective(state, player);
    } else if (choiceId === 'upgrade' && biz.ownerId === player.id && biz.level === 1) {
      const cost = getBusinessUpgradeCost(player, space.index);
      if (player.cash < cost) throw new Error('Insufficient cash.');
      player.cash -= cost;
      biz.level = 2;
      player.influence += 1;
      pushLog(state, player.name, `Expanded ${space.name} for ₹${cost} (+1★).`, 'finance');
    } else {
      pushLog(state, player.name, `Passed on ${space.name}.`, 'move');
    }
  } else if (decision.type === 'ledger_event' && decision.event) {
    const choice = decision.event.choices.find((c) => c.id === choiceId) ?? decision.event.choices[0];
    if (choice.cashDelta) player.cash += choice.cashDelta;
    if (choice.influenceDelta) player.influence = Math.max(0, player.influence + choice.influenceDelta);
    if (choice.drawCard) {
      const card = drawCardFromDeck(state);
      if (card) player.hand.push(card);
    }
    pushLog(state, player.name, `${decision.event.title}: ${choice.effectSummary}`, 'story');
    checkRestructuring(state, player);
  } else if (decision.type === 'connect_route' && decision.routeOptions) {
    if (choiceId === 'connect' && targetSpaceIndex !== undefined) {
      const opt = decision.routeOptions.find((r) => r.toIndex === targetSpaceIndex);
      if (opt) {
        state.pendingDecision = null;
        connectRoute(state, player.id, opt.fromIndex, opt.toIndex);
        state.turnPhase = 'action_or_end';
        return state;
      }
    }
    pushLog(state, player.name, 'Skipped route connection for now.', 'move');
  } else if (decision.type === 'jugaad_choice') {
    if (choiceId === 'cash') {
      player.cash += 550;
      pushLog(state, player.name, 'Jugaad: Collected +₹550 cash!', 'card');
    } else {
      const oldPos = player.position;
      player.position = (oldPos + 2) % BOARD_SPACES.length;
      if (oldPos + 2 >= BOARD_SPACES.length) handleStartPass(state, player);
      pushLog(state, player.name, `Jugaad: Hopped +2 spaces to ${BOARD_SPACES[player.position].name}!`, 'card');
      state.pendingDecision = null;
      handleLanding(state, player);
      return state;
    }
  }

  state.pendingDecision = null;
  state.turnPhase = 'action_or_end';
  return state;
}

export function playActionCard(state: GameState, playerId: string, cardId: string): GameState {
  const current = state.players[state.currentTurnIndex];
  if (!current || current.id !== playerId) throw new Error('Only play cards on your turn.');
  if (state.turnPhase === 'decision') throw new Error('Resolve your current decision first.');

  const idx = current.hand.findIndex((c) => c.id === cardId);
  if (idx === -1) throw new Error('Card not found.');

  const [card] = current.hand.splice(idx, 1);
  state.discardPile.push(card);
  current.stats.cardsPlayed += 1;

  switch (card.effectType) {
    case 'interrupt_rent': {
      current.cash += 450;
      pushLog(state, current.name, `Played "${card.name}": +₹450 goodwill.`, 'card');
      break;
    }
    case 'jugaad_choice': {
      state.pendingDecision = {
        type: 'jugaad_choice',
        playerId: current.id,
        message: 'Jugaad! Gain +₹550 cash OR move +2 spaces?',
      };
      state.turnPhase = 'decision';
      return state;
    }
    case 'move_forward': {
      const oldPos = current.position;
      current.position = (oldPos + 3) % BOARD_SPACES.length;
      if (oldPos + 3 >= BOARD_SPACES.length) handleStartPass(state, current);
      pushLog(state, current.name, `Played "${card.name}": moved +3 to ${BOARD_SPACES[current.position].name}.`, 'card');
      handleLanding(state, current);
      return state;
    }
    case 'festival_boost': {
      state.festivalActiveUntilRound = state.round + 2;
      current.cash += 400;
      pushLog(state, current.name, `Played "${card.name}": Markets & Food +40% (+₹400)!`, 'card');
      break;
    }
    case 'protect_business': {
      current.influence += 2;
      pushLog(state, current.name, `Played "${card.name}": +2 City Influence!`, 'card');
      break;
    }
    case 'challenge_rival': {
      const rivals = state.players.filter((p) => p.id !== current.id);
      rivals.sort((a, b) => computeNetWorth(state, b) - computeNetWorth(state, a));
      if (rivals[0]) {
        rivals[0].cash -= 400;
        state.cityTreasury += 400;
        checkRestructuring(state, rivals[0]);
      }
      current.influence += 1;
      pushLog(state, current.name, `Played "${card.name}": Challenged ${rivals[0]?.name ?? 'rival'} (+1★)!`, 'card');
      break;
    }
    case 'trade_deal': {
      current.cash += 450;
      current.influence += 1;
      pushLog(state, current.name, `Played "${card.name}": +₹450 & +1★!`, 'card');
      break;
    }
    case 'monsoon_disrupt': {
      state.cityTreasury += 300;
      for (const biz of Object.values(state.businesses)) {
        if (BOARD_SPACES[biz.spaceIndex].category === 'Transport & Logistics') {
          biz.disruptedUntilRound = state.round + 1;
        }
      }
      pushLog(state, current.name, `Played "${card.name}": Transport slowed 1 round.`, 'card');
      break;
    }
  }
  return state;
}

export function proposeTrade(
  state: GameState,
  fromPlayerId: string,
  toPlayerId: string,
  offeredCash: number,
  requestedSpaceIndex: number
): GameState {
  if (state.currentHeadline.effectCode === 'upi_outage') {
    throw new Error('UPI Outage Headline: Player-to-player trades are paused this round!');
  }
  const fromPlayer = state.players.find((p) => p.id === fromPlayerId);
  const toPlayer = state.players.find((p) => p.id === toPlayerId);
  const biz = state.businesses[requestedSpaceIndex];

  if (!fromPlayer || !toPlayer || !biz || biz.ownerId !== toPlayerId) {
    throw new Error('Invalid trade offer.');
  }
  if (offeredCash <= 0 || fromPlayer.cash < offeredCash) {
    throw new Error('Insufficient cash.');
  }

  const space = BOARD_SPACES[requestedSpaceIndex];
  const fairValue = (space.cost ?? 1500) * (biz.level === 2 ? 1.6 : 1.15);

  if (toPlayer.isBot) {
    if (offeredCash >= fairValue) {
      fromPlayer.cash -= offeredCash;
      toPlayer.cash += offeredCash;
      biz.ownerId = fromPlayer.id;
      fromPlayer.stats.dealsCompleted += 1;
      checkSecretObjective(state, fromPlayer);
      pushLog(state, fromPlayer.name, `Bought ${space.name} from ${toPlayer.name} for ₹${offeredCash}!`, 'finance');
    } else {
      pushLog(state, toPlayer.name, `Declined ₹${offeredCash} for ${space.name}.`, 'finance');
    }
    return state;
  }

  state.pendingDecision = {
    type: 'deal_offer',
    playerId: toPlayerId,
    spaceIndex: requestedSpaceIndex,
    deal: { fromPlayerId, toPlayerId, offeredCash, requestedSpaceIndex },
    message: `${fromPlayer.name} offers ₹${offeredCash} for ${space.name}. Accept?`,
  };
  return state;
}

export function respondTrade(state: GameState, playerId: string, accept: boolean): GameState {
  const decision = state.pendingDecision;
  if (!decision || decision.type !== 'deal_offer' || !decision.deal || decision.playerId !== playerId) {
    throw new Error('No pending trade.');
  }
  const { fromPlayerId, toPlayerId, offeredCash, requestedSpaceIndex } = decision.deal;
  const fromPlayer = state.players.find((p) => p.id === fromPlayerId)!;
  const toPlayer = state.players.find((p) => p.id === toPlayerId)!;
  const biz = state.businesses[requestedSpaceIndex];
  const space = BOARD_SPACES[requestedSpaceIndex];

  if (accept && fromPlayer.cash >= offeredCash && biz.ownerId === toPlayerId) {
    fromPlayer.cash -= offeredCash;
    toPlayer.cash += offeredCash;
    biz.ownerId = fromPlayer.id;
    fromPlayer.stats.dealsCompleted += 1;
    checkSecretObjective(state, fromPlayer);
    pushLog(state, toPlayer.name, `Sold ${space.name} to ${fromPlayer.name} for ₹${offeredCash}!`, 'finance');
  } else {
    pushLog(state, toPlayer.name, `Declined offer for ${space.name}.`, 'finance');
  }
  state.pendingDecision = null;
  return state;
}

export function computeBusinessInsights(state: GameState): PlayerInsightReport[] {
  return state.players.map((p) => {
    const netWorth = computeNetWorth(state, p);
    const prosperityScore = netWorth + p.influence * 500;
    const owned = Object.values(state.businesses).filter((b) => b.ownerId === p.id);
    const regions = new Set(owned.map((b) => BOARD_SPACES[b.spaceIndex].district));

    let takeaway = 'Balanced mix of cash, businesses, and City Influence.';
    if (p.stats.routesConnected >= 2) {
      takeaway = 'Connecting trade routes multiplied your network income!';
    } else if (regions.size >= 3) {
      takeaway = 'Smart diversification across multiple regions of Bharat.';
    }

    return {
      playerId: p.id,
      playerName: p.name,
      characterName: CHARACTERS[p.characterId].name,
      netWorth,
      influence: p.influence,
      prosperityScore,
      routesConnected: p.stats.routesConnected,
      diversificationCount: regions.size,
      objectiveCompleted: p.objectiveCompleted,
      takeaway,
    };
  });
}

export function checkWinCondition(state: GameState): boolean {
  if (state.round > state.maxRounds) {
    const sorted = [...state.players].sort(
      (a, b) =>
        computeNetWorth(state, b) + b.influence * 500 - (computeNetWorth(state, a) + a.influence * 500)
    );
    const winner = sorted[0];
    state.phase = 'finished';
    state.winnerId = winner.id;
    state.winReason = `10 Rounds completed! ${winner.name} built Bharat’s strongest network with the highest Prosperity Score!`;
    state.insightsReport = computeBusinessInsights(state);
    return true;
  }
  return false;
}

export function endTurn(state: GameState, playerId: string): GameState {
  const current = state.players[state.currentTurnIndex];
  if (!current || current.id !== playerId) throw new Error('Not your turn.');
  if (state.turnPhase === 'roll') throw new Error('Roll the die first.');
  if (state.turnPhase === 'decision') throw new Error('Resolve your current decision first.');

  state.currentTurnIndex = (state.currentTurnIndex + 1) % state.players.length;
  if (state.currentTurnIndex === 0) {
    state.round += 1;
    if (state.round <= state.maxRounds) {
      state.currentHeadline = ROUND_HEADLINES[(state.round - 1) % ROUND_HEADLINES.length];
      pushLog(
        state,
        `Round ${state.round} Headline`,
        `${state.currentHeadline.headline} — ${state.currentHeadline.effectText}`,
        'story'
      );
    }
  }
  state.turnPhase = 'roll';
  state.lastDice = null;

  checkWinCondition(state);
  return state;
}

export { DISTRICT_META };
