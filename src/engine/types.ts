export type DistrictId =
  | 'west_coast'
  | 'north_heartland'
  | 'south_corridor'
  | 'east_trade'
  | 'central';

export type BusinessCategory =
  | 'Textiles & Handicrafts'
  | 'Tea & Food'
  | 'Transport & Logistics'
  | 'Hotels & Markets'
  | 'Ports & Maritime'
  | 'Heritage & Culture'
  | 'Technology & Energy';

export type SpaceType =
  | 'start'
  | 'business'
  | 'railway'
  | 'port'
  | 'market'
  | 'heritage'
  | 'event'
  | 'junction';

export interface BoardSpace {
  index: number;
  name: string;
  city: string;
  hindiSubtitle: string;
  type: SpaceType;
  district: DistrictId;
  category?: BusinessCategory;
  cost?: number;
  baseRent?: number;
  description: string;
  culturalNote: string;
  financialTip: string;
}

export type CharacterId = 'meera' | 'aarav' | 'kavya' | 'kabir';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  age: number;
  origin: string;
  title: string;
  ambition: string;
  abilityName: string;
  abilityDescription: string;
  backstory: string;
  accentColor: string;
  badgeText: string;
}

export type CardEffectType =
  | 'interrupt_rent'
  | 'jugaad_choice'
  | 'move_forward'
  | 'festival_boost'
  | 'protect_business'
  | 'challenge_rival'
  | 'trade_deal'
  | 'monsoon_disrupt';

export interface ActionCard {
  id: string;
  templateId: string;
  name: string;
  hindiTag: string;
  category: 'Disruption' | 'Movement' | 'Economy' | 'Negotiation';
  effectType: CardEffectType;
  description: string;
  flavorText: string;
  financialConcept: string;
}

export interface RoundHeadline {
  id: string;
  headline: string;
  tag: string;
  description: string;
  effectText: string;
  effectCode:
    | 'late_monsoon'
    | 'upi_outage'
    | 'festival_sale'
    | 'power_spike'
    | 'highway_expansion'
    | 'heritage_revival';
}

export interface SecretObjective {
  id: string;
  title: string;
  description: string;
  rewardCash: number;
  rewardInfluence: number;
  checkType:
    | 'golden_quadrilateral'
    | 'silicon_corridor'
    | 'sea_lanes'
    | 'textile_trail'
    | 'heritage_route';
}

export interface LedgerEvent {
  id: string;
  title: string;
  speaker: string;
  narrative: string;
  choices: {
    id: string;
    label: string;
    effectSummary: string;
    cashDelta?: number;
    influenceDelta?: number;
    drawCard?: boolean;
  }[];
}

export interface RouteConnection {
  id: string;
  fromIndex: number;
  toIndex: number;
  ownerId: string;
  isPortToRail: boolean;
}

export interface BusinessState {
  spaceIndex: number;
  ownerId: string | null;
  level: 1 | 2;
  disruptedUntilRound: number;
}

export interface PlayerState {
  id: string;
  sessionToken: string;
  name: string;
  characterId: CharacterId;
  isBot: boolean;
  connected: boolean;
  ready: boolean;
  position: number;
  cash: number;
  influence: number;
  hand: ActionCard[];
  secretObjective: SecretObjective | null;
  objectiveCompleted: boolean;
  inRestructuring: boolean;
  stats: {
    rentCollected: number;
    rentPaid: number;
    businessesBought: number;
    routesConnected: number;
    cardsPlayed: number;
    dealsCompleted: number;
  };
}

export interface PendingDecision {
  type: 'buy_or_skip' | 'ledger_event' | 'connect_route' | 'jugaad_choice' | 'deal_offer';
  playerId: string;
  spaceIndex?: number;
  event?: LedgerEvent;
  routeOptions?: { fromIndex: number; toIndex: number; cost: number; label: string }[];
  deal?: {
    fromPlayerId: string;
    toPlayerId: string;
    offeredCash: number;
    requestedSpaceIndex: number;
  };
  message: string;
}

export interface GameLogEntry {
  id: string;
  round: number;
  timestamp: number;
  actorName: string;
  text: string;
  type: 'move' | 'finance' | 'card' | 'story' | 'route' | 'system';
  insight?: string;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  text: string;
  timestamp: number;
}

export interface PlayerInsightReport {
  playerId: string;
  playerName: string;
  characterName: string;
  netWorth: number;
  influence: number;
  prosperityScore: number;
  routesConnected: number;
  diversificationCount: number;
  objectiveCompleted: boolean;
  takeaway: string;
}

export interface GameState {
  roomId: string;
  phase: 'lobby' | 'playing' | 'finished';
  round: number;
  maxRounds: number;
  currentTurnIndex: number;
  turnPhase: 'roll' | 'decision' | 'action_or_end';
  lastDice: [number, number] | null;
  currentHeadline: RoundHeadline;
  cityTreasury: number;
  festivalActiveUntilRound: number;
  players: PlayerState[];
  businesses: Record<number, BusinessState>;
  routes: RouteConnection[];
  actionDeck: ActionCard[];
  discardPile: ActionCard[];
  pendingDecision: PendingDecision | null;
  logs: GameLogEntry[];
  chat: ChatMessage[];
  winnerId: string | null;
  winReason: string | null;
  insightsReport: PlayerInsightReport[] | null;
}
