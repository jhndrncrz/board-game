import { GameState, GameAnnouncement } from '@board-game/shared';
import { canAffordOffer, getMigrationPolicyType, hasPolicy } from '../utils/playerActionUtils';

export interface TradeActionDeps {
  consumeMainAction: (playerId: string) => void;
  sendRequest: (fromId: string, request: any) => void;
  addAnnouncement: (kind: GameAnnouncement['kind'], message: string, context?: any) => void;
}

export interface MigrationDeps extends Omit<TradeActionDeps, 'consumeMainAction'> {
  consumeMainAction?: (playerId: string) => void;
}

export function tradeResources(
  state: GameState,
  playerId: string,
  targetPlayerId: string,
  offer: Record<string, number>,
  request: Record<string, number>,
  deps: TradeActionDeps,
): void {
  const sender = state.players[playerId];
  const receiver = state.players[targetPlayerId];
  if (!sender || !receiver) {
    throw new Error('Player not found in this match');
  }

  const hasTradePolicy = hasPolicy(sender, 'p_common_market') || hasPolicy(sender, 'p_equal_access') || hasPolicy(sender, 'p_regional_coop');
  if (!hasTradePolicy) {
    throw new Error('You must have an active Trade policy (like Common Market or Equal Access) to initiate an open trade.');
  }

  deps.consumeMainAction(playerId);

  if (sender.id === receiver.id) {
    throw new Error('You cannot trade with yourself');
  }

  const normalizedOffer = offer; // normalizeTradePayload is already called in playingActionFlow
  const normalizedRequest = request;
  if (Object.keys(normalizedOffer).length === 0 && Object.keys(normalizedRequest).length === 0) {
    throw new Error('Trade must include at least one offered or requested resource');
  }

  if (!canAffordOffer(sender, normalizedOffer)) {
    throw new Error('Insufficient resources for trade offer');
  }

  deps.sendRequest(playerId, {
    type: 'Trade',
    toPlayerId: targetPlayerId,
    payload: { offer: normalizedOffer, request: normalizedRequest },
  });

  deps.addAnnouncement('trade', `${sender.name} proposed a trade to ${receiver.name}.`, { actorId: playerId, targetId: targetPlayerId });
}

export function migratePopulation(
  state: GameState,
  playerId: string,
  targetPlayerId: string,
  deps: MigrationDeps,
): void {
  const sender = state.players[playerId];
  const receiver = state.players[targetPlayerId];
  if (!sender || !receiver) {
    throw new Error('Player not found in this match');
  }
  if (sender.id === receiver.id) {
    throw new Error('You cannot migrate population to yourself');
  }
  if (sender.resources.population < 1) {
    throw new Error('Insufficient Population');
  }

  // Check if player has migration-enabling policies
  const hasMigrationPolicy = hasPolicy(sender, 'p_migration_accord') || 
                             hasPolicy(sender, 'p_climate_mgr') ||
                             hasPolicy(sender, 'px_open_borders');

  // Migration policies allow free migrations; others consume main action
  if (!hasMigrationPolicy && deps.consumeMainAction) {
    deps.consumeMainAction(playerId);
  }

  deps.sendRequest(playerId, {
    type: 'Migration',
    toPlayerId: targetPlayerId,
    payload: { policyType: getMigrationPolicyType(sender) },
  });

  deps.addAnnouncement('action', `${sender.name} proposed a migration agreement to ${receiver.name}.`, { actorId: playerId, targetId: targetPlayerId });
}
