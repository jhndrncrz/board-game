export type ResourceType = 'NaturalResource' | 'Population' | 'Technology';

export interface CountryProfile {
  id: string;
  name: string;
  description: string;
  startingResources: {
    natural: number;
    population: number;
    technology: number;
  };
}

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    id: 'verdant_union',
    name: 'Verdant Union',
    description: 'The first Natural Resource tile you control each round produces +1 additional Natural Resource.',
    startingResources: { natural: 5, population: 3, technology: 2 },
  },
  {
    id: 'meridian_commonwealth',
    name: 'Meridian Commonwealth',
    description: 'Once per round, when you complete a trade where both nations exchange at least 1 resource, you and the other participant each gain 1 AP.',
    startingResources: { natural: 3, population: 5, technology: 2 },
  },
  {
    id: 'helix_republic',
    name: 'Helix Republic',
    description: 'The first Policy card you play each round costs 1 fewer Technology, to a minimum cost of 0.',
    startingResources: { natural: 2, population: 3, technology: 5 },
  },
  {
    id: 'harbor_compact',
    name: 'Harbor Compact',
    description: 'Once per round, when you resolve an aid card that gives resources to another nation, gain 1 AP.',
    startingResources: { natural: 4, population: 4, technology: 3 },
  },
  {
    id: 'frontier_accord',
    name: 'Frontier Accord',
    description: 'Once per round, you may reroll one die you rolled during a contest.',
    startingResources: { natural: 4, population: 2, technology: 4 },
  },
  {
    id: 'sanctuary_league',
    name: 'Sanctuary League',
    description: 'Once per round, reduce your upkeep loss by 1 Natural Resource.',
    startingResources: { natural: 5, population: 4, technology: 2 },
  },
  {
    id: 'relay_federation',
    name: 'Relay Federation',
    description: 'Once per round, you may play a Trade card without spending your main action.',
    startingResources: { natural: 3, population: 4, technology: 4 },
  }
];

import { CardType, CardAlignment } from '../constants/cards';
import { RequestType } from '../constants/requests';

export interface Card {
  id: string;
  name: string;
  type: CardType;
  alignment: CardAlignment;
  description: string;
  costResources?: Partial<Record<ResourceType, number>>;
  costAP?: number;
  prerequisites?: string[];
  persistence?: 'Single-use' | 'Persistent';
  tags?: string[];
}

export interface Player {
  id: string;
  name: string;
  color: string;
  avatar?: string;
  countryId?: string;
  isReady: boolean;
  resources: {
    natural: number;
    population: number;
    technology: number;
  };
  advancementPoints: number;
  hand: Card[];
  drawPile?: Card[];
  discardPile?: Card[];
  activePolicies: Card[];
  isCollapsed: boolean;
  collapseTurns: number; // New: track consecutive rounds of collapse
  hasPlayedMainActionThisTurn: boolean;
  
  // Tracking for complex effects
  cardStorage: Record<string, number>;
  roundFlags: {
    coopPlayed: boolean;
    selfishPlayed: boolean;
    tradesDone: number;
    tilesAnnexed: number;
    popRecovered: number;
  };
  oncePerRoundActionsUsed: string[];
  factionPerkUsedThisRound: boolean;
}

export interface Tile {
  id: string;
  q: number;
  r: number;
  resourcePrefix?: ResourceType;
  ownerId: string | null;
  isHome?: boolean; // New: protect home tiles
}

export interface GameConfig {
  boardRadius: number;
  startingStability: number;
  victoryThresholdBase: number;
  victoryThresholdPerPlayer: number;
  maxActivePolicies: number;
  apCapOwnTurn: number;
  apCapOpponentTurn: number;
  sdgMilestonesRequired: number;
  deckMode?: DeckMode;
  debugDisableSupportLimits?: boolean;
  debugDisableUpkeep?: boolean;
  debugDisableCollapse?: boolean;
}

export interface SDGMilestone {
  id: string;
  name: string;
  description: string;
  completed: boolean;
  completedBy?: string;
}

export type DeckMode = 'Sprint' | 'Standard' | 'Full';

export interface GameRequest {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  type: RequestType;
  // TODO: Replace with discriminated union based on `type` during Game.ts decomposition
  payload: Record<string, any>;
  status: 'Pending' | 'Accepted' | 'Declined';
}

export interface DelayedEffect {
  id: string;
  type: string;
  expiresRound: number;
  // TODO: Replace with discriminated union based on `type` during Game.ts decomposition
  payload: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
}

export interface GameAnnouncement {
  id: string;
  kind: 'setup' | 'action' | 'trade' | 'territory' | 'milestone' | 'event' | 'collapse' | 'surrender' | 'elimination' | 'system' | 'warning';
  message: string;
  timestamp: number;
  actorId?: string;
  targetId?: string;
  cardId?: string;
}

export interface LobbyRoomSummary {
  roomId: string;
  roomName: string;
  hostName: string;
  status: GameState['status'];
  playerCount: number;
  maxPlayers: number;
  isLocked: boolean;
  hasPassword: boolean;
  allowSpectators: boolean;
  joinable: boolean;
  spectatorCount: number;
  createdAt: number;
}

export interface GameResult {
  winner: 'Players' | 'GlobalLoss';
  reason: string;
  totalAP: number;
  milestonesCompleted: number;
  finalStability: number;
  playerStats: Record<string, {
    resources: number;
    name: string;
    color: string;
  }>;
  stabilityHistory?: number[]; // [NEW] Track stability at end of each round
  apHistory?: Record<string, number[]>; // [NEW] Track AP per player at end of each round
}

export interface GameState {
  roomId: string;
  status: import('./../constants/gameStates').GameStatus;
  roundNumber: number;
  players: Record<string, Player>;
  turnOrder: string[];
  currentTurnIndex: number;
  phase: import('./../constants/gameStates').TurnPhase;
  globalStability: number;
  currentWorldEvent?: { name: string; description: string };
  board: Record<string, Tile>;
  config: GameConfig;
  milestones: Record<string, SDGMilestone>;
  roundAPGained: Record<string, { ownTurn: number; opponentTurn: number }>;
  
  // Complex effects
  delayedEffects: DelayedEffect[];
  pendingRequests: GameRequest[];
  chatMessages: ChatMessage[];
  cardStorage: Record<string, any>;
  stabilityRiseThisRound: number;
  coopCardsPlayedThisRound: number;
  announcements: GameAnnouncement[];
  
  // Quick Window priority tracking
  quickWindowOrder: string[];
  quickWindowActiveIndex: number | null;
  hasPassedQuickWindow: Record<string, boolean>;

  setupOrder?: string[];
  setupActiveIndex?: number | null;

  result?: GameResult;
  stabilityHistory: number[]; // [NEW]
  apHistory: Record<string, number[]>; // [NEW]
}

export type ReactionEmoji = 'like' | 'heart' | 'laugh' | 'wow' | 'sad' | 'angry';

export type ClientAction =
  | {
      type: 'CREATE_ROOM';
      roomId: string;
      playerName: string;
      roomName?: string;
      isLocked?: boolean;
      password?: string;
      allowSpectators?: boolean;
    }
  | { type: 'JOIN_ROOM'; roomId: string; playerName: string; password?: string; asSpectator?: boolean }
  | { type: 'LEAVE_ROOM' }
  | { type: 'SURRENDER' }
  | { type: 'GET_LOBBY_DIRECTORY' }
  | { type: 'GLOBAL_CHAT'; text: string }
  | {
      type: 'SET_ROOM_PRIVACY';
      roomName?: string;
      isLocked?: boolean;
      password?: string;
      allowSpectators?: boolean;
    }
  | { type: 'RECONNECT'; token: string }
  | { type: 'KICK_PLAYER'; targetPlayerId: string }
  | { type: 'START_GAME' }
  | { type: 'SELECT_COUNTRY'; countryId: string }
  | { type: 'CLAIM_SETUP_TILE'; tileId: string; asHome: boolean }
  | { type: 'UPDATE_CONFIG'; config: Partial<GameConfig> }
  | { type: 'PLAY_CARD'; cardId: string; targetTileId?: string; targetPlayerId?: string; substitution?: ResourceType; offer?: Record<string, number>; request?: Record<string, number>; resourceType?: string }
  | { type: 'DISCARD_CARD'; cardId: string }
  | { type: 'ANNEX_TILE'; tileId: string }
  | { type: 'CONTEST_TILE'; tileId: string }
  | { type: 'TRADE_RESOURCES'; targetPlayerId: string; offer: Record<string, number>; request: Record<string, number> }
  | { type: 'MIGRATE_POPULATION'; targetPlayerId: string }
  | { type: 'SEND_CHAT'; text: string }
  | { type: 'TOGGLE_READY' }
  | { type: 'UPDATE_PROFILE'; name?: string; color?: string; avatar?: string }
  | { type: 'SEND_REQUEST'; request: Record<string, any> }
  | { type: 'USE_CARD_ABILITY'; cardId: string; abilityId: string; payload?: Record<string, any> }
  | { type: 'RESPOND_TO_REQUEST'; requestId: string; accept: boolean }
  | { type: 'NEXT_PHASE' }
  | { type: 'PASS_QUICK_WINDOW' }
  | { type: 'GET_GAME_HISTORY' }
  | { type: 'SEND_REACTION'; emoji: ReactionEmoji };

export interface ActionBlockedPayload {
  type: 'ACTION_BLOCKED';
  message: string;
}

export interface ServerIssuePayload {
  type: 'SERVER_ISSUE';
  message: string;
}

export interface ClientToServerEvents {
  action: (action: ClientAction) => void;
}

export interface ServerToClientEvents {
  session: (data: { token: string }) => void;
  state_update: (event:
    | { type: 'GAME_STATE_UPDATE'; state: GameState }
    | { type: 'GAME_HISTORY_UPDATE'; history: any[] }
  ) => void;
  lobby_directory: (event: { type: 'LOBBY_DIRECTORY_UPDATE'; rooms: LobbyRoomSummary[] }) => void;
  global_chat: (event: { type: 'GLOBAL_CHAT_UPDATE'; messages: ChatMessage[] }) => void;
  left_room: (event: { roomId: string; surrendered?: boolean }) => void;
  kicked: (event: { roomId?: string; message?: string }) => void;
  action_blocked: (payload: ActionBlockedPayload) => void;
  error: (payload: ServerIssuePayload | Error) => void;
  reaction: (event: { type: 'REACTION_EMITTED'; playerId: string; emoji: ReactionEmoji; timestamp: number }) => void;
}
