import { CARD_TYPE } from '@board-game/shared';
import { Card, ClientAction, GameAnnouncement, GameState, Player, ResourceType , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { getBaseCardId } from '../utils/playerActionUtils';

interface PlayCardDeps {
  hasPolicy: (player: Player, baseId: string) => boolean;
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
  modifyStability: (amount: number) => void;
  executeCardEffect: (playerId: string, card: Card, action: Extract<ClientAction, { type: 'PLAY_CARD' }>) => void;
  moveCardToDiscard: (playerId: string, card: Card) => void;
  enforceSupportLimits: (playerId: string) => void;
  advanceQuickWindow: () => void;
}

const TARGET_PLAYER_REQUIRED_CARD_IDS = new Set([
  'qx_influx',
  'qx_hotline',
  'qx_protest',
]);

const TARGET_TILE_REQUIRED_CARD_IDS = new Set([
  'a_annex',
  'a_border_push',
  'a_conflict',
  'a_border_fort',
  'ax_repair',
  'ax_nationalize',
  'ax_audit',
  'qx_inspection',
]);

export function playCardAction(
  state: GameState,
  playerId: string,
  action: Extract<ClientAction, { type: 'PLAY_CARD' }>,
  deps: PlayCardDeps,
): void {
  const player = state.players[playerId];
  if (!player) {
    throw new Error('Player not found in this match');
  }

  const cardIndex = player.hand.findIndex((card) => card.id === action.cardId);
  if (cardIndex === -1) {
    throw new Error('Card not in hand');
  }

  const card = player.hand[cardIndex];
  validateCardPlay(state, player, card, action, deps.hasPolicy);
  payCardCost(state, player, card, action.substitution, deps.hasPolicy, deps.addAnnouncement);

  player.hand.splice(cardIndex, 1);

  const counterIdx = state.delayedEffects.findIndex(
    (effect) => effect.type === 'Counterproposal' && effect.payload.targetPlayerId === playerId,
  );
  if (counterIdx !== -1) {
    deps.addAnnouncement('warning', 'Card play canceled by Counterproposal!', { actorId: playerId });
    state.delayedEffects.splice(counterIdx, 1);
    return;
  }

  if (card.alignment === 'Cooperative') {
    deps.modifyStability(1);
    player.roundFlags.coopPlayed = true;
    state.coopCardsPlayedThisRound++;
  }

  if (card.alignment === 'Selfish') {
    deps.modifyStability(-1);
    player.roundFlags.selfishPlayed = true;
  }

  if (card.type === CARD_TYPE.POLICY) {
    player.activePolicies.push(card);
    if (player.activePolicies.length > state.config.maxActivePolicies) {
      const removedPolicy = player.activePolicies.shift();
      if (removedPolicy) {
        deps.moveCardToDiscard(playerId, removedPolicy);
      }
    }
  } else {
    deps.moveCardToDiscard(playerId, card);
  }

  if (card.type !== CARD_TYPE.POLICY) {
    deps.addAnnouncement('action', `${player.name} played ${card.name}.`, { actorId: playerId, cardId: card.id });
  } else {
    deps.addAnnouncement('system', `${player.name} enacted policy: ${card.name}.`, { actorId: playerId, cardId: card.id });
  }
  deps.executeCardEffect(playerId, card, action);
  state.cardStorage['played_card_this_turn'] = true;
  deps.enforceSupportLimits(playerId);

  if (state.phase === TURN_PHASE.QUICK_WINDOW) {
    deps.advanceQuickWindow();
  }
}

function validateCardPlay(
  state: GameState,
  player: Player,
  card: Card,
  action: Extract<ClientAction, { type: 'PLAY_CARD' }>,
  hasPolicy: (player: Player, baseId: string) => boolean,
): void {
  const isTradeCard = ['a_trade_caravan', 'ax_trade_mission', 'ax_exchange'].includes(getBaseCardId(card.id));
  const appliesRelayFedPerk = player.countryId === 'relay_federation' && !player.factionPerkUsedThisRound && isTradeCard;

  if (state.phase === TURN_PHASE.MAIN_ACTION) {
    if (card.type !== CARD_TYPE.QUICK && player.hasPlayedMainActionThisTurn && !appliesRelayFedPerk) {
      throw new Error('Main action already played');
    }
  } else if (state.phase === TURN_PHASE.QUICK_WINDOW) {
    if (card.type !== CARD_TYPE.QUICK) {
      throw new Error('Only Quick cards allowed now');
    }
  } else {
    throw new Error('Cards not allowed in this phase');
  }

  const baseCardId = getBaseCardId(card.id);

  if (TARGET_PLAYER_REQUIRED_CARD_IDS.has(baseCardId) && !action.targetPlayerId) {
    throw new Error('This card requires a target player');
  }

  if (TARGET_TILE_REQUIRED_CARD_IDS.has(baseCardId) && !action.targetTileId) {
    throw new Error('This card requires a target tile');
  }

  if (!card.prerequisites) {
    return;
  }

  for (const prerequisite of card.prerequisites) {
    if (!checkPrerequisite(state, player, prerequisite, action, hasPolicy)) {
      throw new Error(`Prerequisite not met: ${prerequisite}`);
    }
  }
}

function checkPrerequisite(
  state: GameState,
  player: Player,
  prerequisite: string,
  action: Extract<ClientAction, { type: 'PLAY_CARD' }>,
  hasPolicy: (player: Player, baseId: string) => boolean,
): boolean {
  const normalized = prerequisite.toLowerCase().trim();

  const alternativeClauses = normalized.split(/\s+or\s+/i).map((part) => part.trim()).filter(Boolean);
  if (alternativeClauses.length > 1) {
    return alternativeClauses.some((clause) => checkPrerequisite(state, player, clause, action, hasPolicy));
  }

  const ownedTiles = Object.values(state.board).filter((tile) => tile.ownerId === player.id);
  const natTiles = ownedTiles.filter((tile) => tile.resourcePrefix === 'NaturalResource').length;
  const popTiles = ownedTiles.filter((tile) => tile.resourcePrefix === 'Population').length;
  const techTiles = ownedTiles.filter((tile) => tile.resourcePrefix === 'Technology').length;
  const typeCount = new Set(ownedTiles.map((tile) => tile.resourcePrefix).filter(Boolean)).size;
  const targetPlayer = action.targetPlayerId ? state.players[action.targetPlayerId] : null;
  const targetTiles = targetPlayer
    ? Object.values(state.board).filter((tile) => tile.ownerId === targetPlayer.id)
    : [];

  const atLeast = (input: string, label: string): number | null => {
    const match = input.match(new RegExp(`${label}\\s*(\\d+)\\+`, 'i'));
    return match ? Number(match[1]) : null;
  };

  const populationMin = atLeast(prerequisite, 'Population');
  if (populationMin !== null) {
    return player.resources.population >= populationMin;
  }

  const apMin = atLeast(prerequisite, 'AP');
  if (apMin !== null) {
    return player.advancementPoints >= apMin;
  }

  const technologyMin = atLeast(prerequisite, 'Technology') ?? atLeast(prerequisite, 'Tech');
  if (technologyMin !== null) {
    const effectiveTech = player.resources.technology + (hasPolicy(player, 'px_worker_ownership') ? player.resources.population : 0);
    return effectiveTech >= technologyMin;
  }

  const stabilityMin = atLeast(prerequisite, 'Stability');
  if (stabilityMin !== null) {
    return state.globalStability >= stabilityMin;
  }

  const naturalMin = atLeast(prerequisite, 'NatRes');
  if (naturalMin !== null) {
    return player.resources.natural >= naturalMin;
  }

  const controlTileMinMatch = normalized.match(/control\s+(?:at least\s+)?(\d+)\+?\s+tiles?/);
  if (controlTileMinMatch) {
    return ownedTiles.length >= Number(controlTileMinMatch[1]);
  }

  if (normalized.includes('control 1+ tile') || normalized.includes('control at least 1 tile')) {
    return ownedTiles.length >= 1;
  }

  if (normalized.includes('control natres tile') || normalized.includes('control 1+ natres tile')) {
    return natTiles >= 1;
  }
  if (normalized.includes('control 2+ natres tiles')) {
    return natTiles >= 2;
  }
  if (normalized.includes('control 1+ pop tile')) {
    return popTiles >= 1;
  }
  if (normalized.includes('control 2+ pop tiles')) {
    return popTiles >= 2;
  }
  if (normalized.includes('control 2+ tech tiles')) {
    return techTiles >= 2;
  }

  if (normalized.includes('control 2+ different types')) {
    return typeCount >= 2;
  }
  if (normalized.includes('control all types') || normalized.includes('all resource types') || normalized.includes('have all res types')) {
    return typeCount >= 3;
  }

  if (normalized.includes('have more tech tiles than target')) {
    if (!targetPlayer) {
      return false;
    }
    const targetTechTiles = targetTiles.filter((tile) => tile.resourcePrefix === 'Technology').length;
    return techTiles > targetTechTiles;
  }

  if (normalized.includes('fewest ap')) {
    const minAp = Math.min(...Object.values(state.players).map((entry) => entry.advancementPoints));
    return player.advancementPoints <= minAp;
  }

  if (normalized.includes('target has more ap/tiles')) {
    if (!targetPlayer) {
      return false;
    }
    const moreAp = targetPlayer.advancementPoints > player.advancementPoints;
    const moreTiles = targetTiles.length > ownedTiles.length;
    return moreAp || moreTiles;
  }

  if (normalized.includes('target has more ap')) {
    return targetPlayer ? targetPlayer.advancementPoints > player.advancementPoints : false;
  }

  if (normalized.includes('target has fewer ap')) {
    return targetPlayer ? targetPlayer.advancementPoints < player.advancementPoints : false;
  }

  if (normalized.includes('target has more tiles')) {
    return targetPlayer ? targetTiles.length > ownedTiles.length : false;
  }

  if (normalized.includes('target has 2+ tiles')) {
    return targetPlayer ? targetTiles.length >= 2 : false;
  }

  if (normalized.includes('partner natres <= 2')) {
    return targetPlayer ? targetPlayer.resources.natural <= 2 : false;
  }

  if (normalized.includes('partner natres <= 1')) {
    return targetPlayer ? targetPlayer.resources.natural <= 1 : false;
  }

  if (normalized.includes('partner has fewer natres')) {
    return targetPlayer ? targetPlayer.resources.natural < player.resources.natural : false;
  }

  if (normalized.includes('partner at risk of elimination')) {
    return targetPlayer
      ? targetPlayer.isCollapsed || targetPlayer.resources.natural <= 1 || targetPlayer.resources.population <= 1
      : false;
  }

  if (normalized.includes('nation weighs less than you')) {
    return targetPlayer ? targetPlayer.resources.population < player.resources.population : false;
  }

  if (normalized.includes('natres <= pop')) {
    return player.resources.natural <= player.resources.population;
  }

  if (normalized.includes('natres <= 2')) {
    return player.resources.natural <= 2;
  }

  if (normalized.includes('neutral tile')) {
    if (!action.targetTileId) return false;
    const tile = state.board[action.targetTileId];
    return !!tile && !tile.ownerId;
  }

  if (normalized.includes('enemy tile')) {
    if (!action.targetTileId) return false;
    const tile = state.board[action.targetTileId];
    return !!tile && !!tile.ownerId && tile.ownerId !== player.id;
  }

  if (normalized.includes('target owns tile')) {
    if (!action.targetTileId) return false;
    const tile = state.board[action.targetTileId];
    return !!tile && !!tile.ownerId && tile.ownerId !== player.id;
  }

  if (normalized.includes('event revealed')) {
    return !!state.currentWorldEvent;
  }

  if (normalized.includes('player played card')) {
    return !!state.cardStorage['played_card_this_turn'];
  }

  if (normalized.includes('resource total changed')) {
    return !!state.cardStorage['resource_changed_this_turn'];
  }

  if (normalized.includes('coop policy active')) {
    return player.activePolicies.some((policy) => policy.alignment === 'Cooperative');
  }

  if (normalized.includes('event removed tile this round')) {
    return state.delayedEffects.some((effect) => effect.type === 'RecentTileLoss' && effect.payload.tileId === action.targetTileId);
  }

  if (normalized.includes('targeted by card')) {
    return !!action.targetPlayerId || !!action.targetTileId;
  }

  if (normalized.includes('self elimination risk')) {
    return player.isCollapsed || player.resources.natural <= 1 || player.resources.population <= 1;
  }

  if (normalized.includes('elimination risk')) {
    if (targetPlayer) {
      return targetPlayer.isCollapsed || targetPlayer.resources.natural <= 1 || targetPlayer.resources.population <= 1;
    }
    return player.isCollapsed || player.resources.natural <= 1 || player.resources.population <= 1;
  }

  if (normalized.includes('stability <= 3')) {
    return state.globalStability <= 3;
  }

  if (
    normalized.includes('partner agrees')
    || normalized.includes('willing partner')
    || normalized.includes('partner would lose pop')
    || normalized.includes('partner owes you')
    || normalized.includes('partner gains tech')
    || normalized.includes('partner natres')
    || normalized.includes('someone targeted by hostile')
  ) {
    return !!action.targetPlayerId;
  }

  return true;
}

function payCardCost(
  state: GameState,
  player: Player,
  card: Card,
  substitution: ResourceType | undefined,
  hasPolicy: (player: Player, baseId: string) => boolean,
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void,
): void {
    const isTradeCard = ['a_trade_caravan', 'ax_trade_mission', 'ax_exchange'].includes(getBaseCardId(card.id));
    const appliesRelayFedPerk = player.countryId === 'relay_federation' && !player.factionPerkUsedThisRound && isTradeCard;

    if (!card.costResources && !card.costAP) {
      if (state.phase === TURN_PHASE.MAIN_ACTION) {
        if (appliesRelayFedPerk) {
          player.factionPerkUsedThisRound = true;
        } else {
          player.hasPlayedMainActionThisTurn = true;
        }
      }
      return;
    }

    const costs: Partial<Record<ResourceType, number>> = { ...(card.costResources || {}) };

    const leakIdx = state.delayedEffects.findIndex(
      (effect) => effect.type === 'PolicyLeak' && effect.payload.targetPlayerId === player.id,
    );
    if (leakIdx !== -1) {
      if (costs.NaturalResource) costs.NaturalResource++;
      else if (costs.Population) costs.Population++;
      else if (costs.Technology) costs.Technology++;
      addAnnouncement('warning', `Policy Leak increased card cost for ${player.name}!`, { targetId: player.id });
      state.delayedEffects.splice(leakIdx, 1);
    }

  // Helix Republic faction perk
  if (card.type === CARD_TYPE.POLICY && player.countryId === 'helix_republic' && !player.factionPerkUsedThisRound) {
    player.factionPerkUsedThisRound = true;
    if (costs.Technology && costs.Technology > 0) {
      costs.Technology = Math.max(0, costs.Technology - 1);
    }
  }

  if (card.type === CARD_TYPE.POLICY && hasPolicy(player, 'p_research_consortium') && !player.oncePerRoundActionsUsed.includes('research_consortium_cost_reduction')) {
    for (const resource in costs) {
      const key = resource as ResourceType;
      costs[key] = Math.max(0, (costs[key] || 0) - 1);
    }
    player.oncePerRoundActionsUsed.push('research_consortium_cost_reduction');
  }

  if ((card.id.includes('annex') || card.id.includes('trade')) && hasPolicy(player, 'p_regional_coop')) {
    if (costs.NaturalResource) {
      costs.NaturalResource = Math.max(0, costs.NaturalResource - 1);
    }
  }

  if (substitution && hasPolicy(player, 'p_circular_economy') && !player.oncePerRoundActionsUsed.includes('circular_economy')) {
    const costKeys = Object.keys(costs) as ResourceType[];
    if (costKeys.length >= 2) {
      const resToReplace = costKeys.find((key) => key !== substitution);
      if (resToReplace) {
        const amount = costs[resToReplace] || 0;
        delete costs[resToReplace];
        costs[substitution] = (costs[substitution] || 0) + amount;
        player.oncePerRoundActionsUsed.push('circular_economy');
      }
    }
  }

  const nat = costs.NaturalResource || 0;
  const pop = costs.Population || 0;
  const tech = costs.Technology || 0;

  if (nat > player.resources.natural) throw new Error('Insufficient Natural Resources');
  if (pop > player.resources.population) throw new Error('Insufficient Population');
  if (tech > player.resources.technology) throw new Error('Insufficient Technology');

  player.resources.natural -= nat;
  player.resources.population -= pop;
  player.resources.technology -= tech;

  const hasTransitionDiscount = hasPolicy(player, 'px_just_transition') && !player.oncePerRoundActionsUsed.includes('just_transition');
  const apDiscount = hasTransitionDiscount ? 1 : 0;
  const requiredAP = Math.max(0, (card.costAP || 0) - apDiscount);
  if (requiredAP > player.advancementPoints) {
    throw new Error('Insufficient AP');
  }

  if (card.costAP) {
    let apCost = card.costAP;
    if (hasTransitionDiscount) {
      apCost = Math.max(0, apCost - 1);
      player.oncePerRoundActionsUsed.push('just_transition');
    }
    player.advancementPoints -= apCost;
  }

  if (state.phase === TURN_PHASE.MAIN_ACTION) {
    if (appliesRelayFedPerk) {
      player.factionPerkUsedThisRound = true;
    } else {
      player.hasPlayedMainActionThisTurn = true;
    }
  }
}
