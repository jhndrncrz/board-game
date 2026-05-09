import { REQUEST_TYPE } from '@board-game/shared';
import { getBaseCardId } from '../utils/playerActionUtils';
import { Card, GameAnnouncement, GameRequest, GameState, ResourceType } from '@board-game/shared';

interface RequestFlowDeps {
  modifyResources: (playerId: string, changes: Partial<Record<'natural' | 'population' | 'technology', number>>) => void;
  applyAP: (playerId: string, amount: number, bypassCap?: boolean) => void;
  modifyStability: (amount: number) => void;
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
  drawCard: (playerId?: string) => Card | null;
  hasPolicy: (playerId: string, baseId: string) => boolean;
  mapRes: (resource: string) => 'natural' | 'population' | 'technology';
}

export function sendRequest(state: GameState, fromId: string, request: any): void {
  const id = `req_${Date.now()}_${Math.floor(Math.random() * 1_000_000)}`;
  state.pendingRequests.push({ ...request, id, fromPlayerId: fromId, status: 'Pending' });
}

function assertCanTransfer(player: GameState['players'][string], resource: 'natural' | 'population' | 'technology', amount: number): void {
  if (amount <= 0) {
    return;
  }

  if (player.resources[resource] < amount) {
    const label = resource === 'natural' ? 'Natural Resources' : resource === 'population' ? 'Population' : 'Technology';
    throw new Error(`Insufficient ${label}`);
  }
}

export function respondToRequest(
  state: GameState,
  playerId: string,
  requestId: string,
  accept: boolean,
  resolveRequest: (request: GameRequest) => void,
  addAnnouncement: (kind: GameAnnouncement['kind'], message: string, context?: any) => void
): void {
  const index = state.pendingRequests.findIndex((request) => request.id === requestId);
  if (index === -1) throw new Error('Request not found');

  const request = state.pendingRequests[index];
  if (request.toPlayerId !== playerId) throw new Error('Not authorized to respond to this request');
  if (request.status !== 'Pending') throw new Error('Request already resolved');

  if (accept) {
    resolveRequest(request);
    request.status = 'Accepted';
  } else {
    resolveDeclinedRequest(state, request, addAnnouncement);
    request.status = 'Declined';
  }

  state.pendingRequests.splice(index, 1);
}

function resolveDeclinedRequest(state: GameState, request: GameRequest, addAnnouncement: (kind: GameAnnouncement['kind'], message: string, context?: any) => void): void {
  const sender = state.players[request.fromPlayerId];
  const receiver = state.players[request.toPlayerId];
  if (!sender || !receiver) {
    return;
  }

  if (request.type === REQUEST_TYPE.TRADE_MISSION || request.type === REQUEST_TYPE.TRADE || request.type === REQUEST_TYPE.LOAN || request.type === REQUEST_TYPE.GIFT || request.type === REQUEST_TYPE.CONTRIBUTE) {
    addAnnouncement('warning', `${receiver.name} declined the ${request.type} request from ${sender.name}.`, { actorId: receiver.id, targetId: sender.id });
  }

  if (request.type === REQUEST_TYPE.SEIZE) {
    receiver.advancementPoints = Math.max(0, receiver.advancementPoints - 2);
    addAnnouncement('warning', `${receiver.name} refused the seizure, losing 2 AP!`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.AUDIT) {
    const tile = state.board[request.payload?.tileId];
    if (tile && !tile.isHome) {
      tile.ownerId = null;
      addAnnouncement('territory', `${receiver.name} failed the audit and lost control of ${tile.id}!`, { actorId: sender.id, targetId: receiver.id });
    }
  }
}

export function resolveRequest(state: GameState, request: GameRequest, deps: RequestFlowDeps): void {
  const sender = state.players[request.fromPlayerId];
  const receiver = state.players[request.toPlayerId];
  if (!sender || !receiver) {
    return;
  }

  if (request.type === REQUEST_TYPE.TRADE || request.type === REQUEST_TYPE.TRADE_MISSION) {
    const { offer, request: requested } = request.payload;
    const plannedTransfers: Array<{
      from: GameState['players'][string];
      to: GameState['players'][string];
      resource: 'natural' | 'population' | 'technology';
      amount: number;
    }> = [];

    if (offer) {
      for (const [resource, amount] of Object.entries(offer)) {
        const key = deps.mapRes(resource);
        plannedTransfers.push({ from: sender, to: receiver, resource: key, amount: amount as number });
      }
    }

    if (requested) {
      for (const [resource, amount] of Object.entries(requested)) {
        const key = deps.mapRes(resource);
        plannedTransfers.push({ from: receiver, to: sender, resource: key, amount: amount as number });
      }
    }

    plannedTransfers.forEach((transfer) => assertCanTransfer(transfer.from, transfer.resource, transfer.amount));
    plannedTransfers.forEach((transfer) => {
      transfer.from.resources[transfer.resource] -= transfer.amount;
      transfer.to.resources[transfer.resource] += transfer.amount;
    });
    state.cardStorage['resource_changed_this_turn'] = true;

    sender.roundFlags.tradesDone++;
    receiver.roundFlags.tradesDone++;
    
    // Card-Specific AP Rewards
    const sourceCard = request.payload.sourceCard;
    const sumResourceAmounts = (values: unknown[]): number => (
      values.reduce<number>((sum, amount) => sum + Number(amount || 0), 0)
    );
    const totalResources = sumResourceAmounts(Object.values(offer || {})) + sumResourceAmounts(Object.values(requested || {}));

    const baseSrc = sourceCard ? getBaseCardId(sourceCard) : '';
    if (baseSrc === 'a_trade_caravan' || baseSrc === 'ax_emergency_transfer') {
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    } else if (baseSrc === 'ax_exchange' && totalResources > 2) {
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    } else if (baseSrc === 'ax_trade_mission') {
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    } else if (sourceCard === 'ax_debt_forgive') {
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    }

    const isMutualExchange = offer && requested && 
                             Object.values(offer).some(val => (val as number) > 0) &&
                             Object.values(requested).some(val => (val as number) > 0);

    if (isMutualExchange) {
      if (sender.countryId === 'meridian_commonwealth' && !sender.factionPerkUsedThisRound) {
        deps.applyAP(sender.id, 1);
        deps.applyAP(receiver.id, 1);
        sender.factionPerkUsedThisRound = true;
      }
      if (receiver.countryId === 'meridian_commonwealth' && !receiver.factionPerkUsedThisRound) {
        deps.applyAP(sender.id, 1);
        deps.applyAP(receiver.id, 1);
        receiver.factionPerkUsedThisRound = true;
      }
    }

    if (deps.hasPolicy(sender.id, 'p_equal_access') && sender.roundFlags.tradesDone === 1) {
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    }

    if (deps.hasPolicy(sender.id, 'p_common_market')) {
      if (totalResources >= 3) {
        deps.applyAP(sender.id, 1);
      }
    }

    if (request.type === REQUEST_TYPE.TRADE_MISSION) {
      deps.drawCard(sender.id);
      deps.drawCard(receiver.id);
    }

    deps.addAnnouncement('trade', `${sender.name} traded resources with ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.MIGRATION) {
    assertCanTransfer(sender, 'population', 1);
    deps.modifyResources(sender.id, { population: -1 });
    deps.modifyResources(receiver.id, { population: 1 });
    state.cardStorage['resource_changed_this_turn'] = true;
    
    // Base migration rewards
    deps.applyAP(sender.id, 1);
    deps.applyAP(receiver.id, 1);

    // Handle policy-specific migration effects
    const policyType = request.payload?.policyType;
    
    if (policyType === 'p_climate_mgr') {
      // Climate Migration: receiver gains 1 NatRes (in addition to base rewards)
      deps.modifyResources(receiver.id, { natural: 1 });
    } else if (policyType === 'px_open_borders') {
      // Open Borders: extra AP for both (2 total instead of 1)
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    } else if (policyType === 'p_migration_accord') {
      // Migration Accord: extra AP for both (2 total instead of 1)
      deps.applyAP(sender.id, 1);
      deps.applyAP(receiver.id, 1);
    }

    deps.addAnnouncement('action', `${sender.name} transferred 1 Population to ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.AID) {
    const amount = request.payload.amount || 2;
    assertCanTransfer(sender, 'natural', amount);
    deps.modifyResources(sender.id, { natural: -amount });
    deps.modifyResources(receiver.id, { natural: amount });

    // Harbor Compact faction perk
    if (sender.countryId === 'harbor_compact' && !sender.factionPerkUsedThisRound) {
      deps.applyAP(sender.id, 1);
      sender.factionPerkUsedThisRound = true;
    }

    state.cardStorage['resource_changed_this_turn'] = true;
    deps.applyAP(sender.id, 1);
    deps.applyAP(receiver.id, 1);
    if (request.payload.mustSave && receiver.resources.natural <= 2) deps.applyAP(sender.id, 1);
    if (receiver.resources.natural <= 2) deps.modifyStability(1);
    deps.addAnnouncement('action', `${sender.name} sent aid to ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.SEIZE) {
    const payment = request.payload?.amount || 1;
    assertCanTransfer(receiver, 'natural', payment);
    receiver.resources.natural -= payment;
    state.cardStorage['resource_changed_this_turn'] = true;
    deps.addAnnouncement('warning', `${receiver.name} paid 1 Natural Resource to avoid a seizure by ${sender.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.AUDIT) {
    const tile = state.board[request.payload?.tileId];
    if (!tile || tile.isHome) {
      return;
    }

    assertCanTransfer(receiver, 'natural', 1);
    receiver.resources.natural -= 1;
    state.cardStorage['resource_changed_this_turn'] = true;
    deps.addAnnouncement('territory', `${receiver.name} paid 1 Natural Resource to keep control of ${tile.id} after an audit.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.GRASSROOTS) {
    const cost = request.payload?.amount || 1;
    if (sender.resources.population < cost) {
      return;
    }

    sender.resources.population -= cost;
    state.cardStorage['resource_changed_this_turn'] = true;
    state.cardStorage['grassroots_spent'] = (state.cardStorage['grassroots_spent'] || 0) + cost;
    deps.applyAP(sender.id, 1);
    if (state.cardStorage['grassroots_spent'] % 2 === 0) {
      deps.modifyStability(1);
    }
    deps.addAnnouncement('event', `${sender.name} joined a grassroots mobilization.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.LOAN) {
    const resource = request.payload.type as ResourceType;
    const resourceKey = resource === 'NaturalResource' ? 'natural' : resource === 'Population' ? 'population' : 'technology';
    assertCanTransfer(sender, resourceKey, 1);
    sender.resources[resourceKey]--;
    receiver.resources[resourceKey]++;
    state.cardStorage['resource_changed_this_turn'] = true;
    state.delayedEffects.push({
      id: 'loan_repay',
      type: 'Debt',
      expiresRound: state.roundNumber + 2,
      payload: { from: receiver.id, to: sender.id, resType: resource },
    });
    deps.addAnnouncement('action', `${sender.name} issued a ${resource === 'NaturalResource' ? 'Natural Resource' : resource} loan to ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.GIFT) {
    const resource = (request.payload.resourceType as ResourceType) || 'NaturalResource';
    const amount = request.payload.amount || 1;
    const resourceKey = resource === 'NaturalResource' ? 'natural' : resource === 'Population' ? 'population' : 'technology';
    assertCanTransfer(sender, resourceKey, amount);
    sender.resources[resourceKey] -= amount;
    receiver.resources[resourceKey] += amount;

    // Harbor Compact faction perk
    if (sender.countryId === 'harbor_compact' && !sender.factionPerkUsedThisRound) {
      deps.applyAP(sender.id, 1);
      sender.factionPerkUsedThisRound = true;
    }

    state.cardStorage['resource_changed_this_turn'] = true;
    deps.applyAP(sender.id, 1);
    if (request.payload.apBonus) deps.modifyStability(1);
    deps.addAnnouncement('action', `${sender.name} gifted ${amount} ${resource === 'NaturalResource' ? 'Natural Resource' : resource} to ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    return;
  }

  if (request.type === REQUEST_TYPE.CONTRIBUTE && request.payload.purpose === 'Stability') {
    const cost = request.payload?.amount || 1;
    if (sender.resources.natural >= cost) {
      sender.resources.natural -= cost;
      state.cardStorage['resource_changed_this_turn'] = true;
      deps.modifyStability(1);
      if (request.payload.cardOwner) {
        state.cardStorage['hearing_contributions'] = (state.cardStorage['hearing_contributions'] || 0) + 1;
        if (state.cardStorage['hearing_contributions'] === 2) {
          deps.drawCard(request.payload.cardOwner);
        }
      }
    }
    return;
  }

  if (request.type === REQUEST_TYPE.SABOTAGE) {
    const tile = state.board[request.payload.tileId];
    if (tile && !tile.isHome) {
      tile.ownerId = null;
      state.cardStorage['resource_changed_this_turn'] = true;
      deps.addAnnouncement('territory', `${sender.name} forced ${receiver.name} to lose control of ${tile.id}.`, { actorId: sender.id, targetId: receiver.id });
    } else {
      receiver.advancementPoints = Math.max(0, receiver.advancementPoints - 2);
      deps.addAnnouncement('warning', `${sender.name} sabotaged ${receiver.name}.`, { actorId: sender.id, targetId: receiver.id });
    }
    return;
  }

  if (request.type === REQUEST_TYPE.BLACK_MARKET) {
    sender.resources.natural = Math.max(0, sender.resources.natural - 1);
    state.cardStorage['resource_changed_this_turn'] = true;
    deps.applyAP(sender.id, 1);
    deps.modifyStability(1);
    return;
  }

  if (request.type === REQUEST_TYPE.VOTE || request.type === REQUEST_TYPE.CONTRIBUTE) {
    const cost = request.payload?.amount || 1;
    if (sender.resources.natural >= cost) {
      sender.resources.natural -= cost;
      state.cardStorage['resource_changed_this_turn'] = true;
      deps.modifyStability(1);
      deps.applyAP(sender.id, 1);
      deps.addAnnouncement('event', `${sender.name} participated in a public vote or contribution.`, { actorId: sender.id });
    }
    return;
  }

  if (request.type === REQUEST_TYPE.SUMMIT) {
    deps.drawCard(sender.id);
    deps.drawCard(receiver.id);
    deps.applyAP(sender.id, 1);
    deps.applyAP(receiver.id, 1);
    deps.addAnnouncement('trade', `${sender.name} and ${receiver.name} resolved a diplomatic summit.`, { actorId: sender.id, targetId: receiver.id });
  }
}
