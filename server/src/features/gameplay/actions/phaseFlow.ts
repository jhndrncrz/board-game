import { Card, GameAnnouncement, GameState, Player , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { WORLD_EVENTS, WorldEvent } from '../data/eventRegistry';

interface PhaseFlowDeps {
  hasPolicy: (player: Player, baseId: string) => boolean;
  applyAP: (playerId: string, amount: number, bypassCap?: boolean) => void;
  modifyStability: (amount: number) => void;
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
  sendRequest: (fromId: string, request: any) => void;
  drawCard: (playerId?: string) => Card | null;
  modifyResources: (playerId: string, changes: Partial<Record<'natural' | 'population' | 'technology', number>>) => void;
  enforceSupportLimits: (playerId: string) => void;
  checkCollapse: (playerId: string) => void;
  finishGame: (winner: 'Players' | 'GlobalLoss', reason: string) => void;
  refillHand: (playerId: string) => void;
  mapRes: (resource: string) => 'natural' | 'population' | 'technology';
  rngPick: <T>(items: T[]) => T;
}

export function progressPhase(state: GameState, deps: PhaseFlowDeps, resolveUpkeepPhase: () => void, resolveRefuelPhase: (playerId: string) => void): void {
  if (state.phase === TURN_PHASE.MAIN_ACTION) {
    state.phase = TURN_PHASE.QUICK_WINDOW;
    const activeId = state.turnOrder[state.currentTurnIndex];
    const others = state.turnOrder.filter((playerId) => playerId !== activeId);
    state.quickWindowOrder = [activeId, ...others];
    state.quickWindowActiveIndex = 0;
    state.hasPassedQuickWindow = {};
  } else if (state.phase === TURN_PHASE.UPKEEP) {
    resolveUpkeepPhase();
    state.phase = TURN_PHASE.REFUEL;
  } else if (state.phase === TURN_PHASE.REFUEL) {
    const activeId = state.turnOrder[state.currentTurnIndex];
    resolveRefuelPhase(activeId);
    state.phase = TURN_PHASE.MAIN_ACTION;
  }
}

export function advanceQuickWindow(state: GameState): void {
  if (state.quickWindowActiveIndex === null) {
    return;
  }

  state.quickWindowActiveIndex++;
  if (state.quickWindowActiveIndex >= state.quickWindowOrder.length) {
    state.quickWindowActiveIndex = null;
    state.quickWindowOrder = [];
    state.phase = TURN_PHASE.UPKEEP;
  }
}

export function resolveUpkeepPhase(state: GameState, deps: PhaseFlowDeps): void {
  if (state.config.debugDisableUpkeep) {
    return;
  }

  const activeId = state.turnOrder[state.currentTurnIndex];
  const player = state.players[activeId];
  if (!player) {
    return;
  }

  if (player.isCollapsed) {
    player.collapseTurns++;
    if (player.collapseTurns >= 2) {
      deps.addAnnouncement('elimination', `${player.name} has been eliminated from the game.`, { actorId: activeId });
      removePlayerFromPlay(state, activeId);
      if (state.turnOrder.length === 0) {
        deps.finishGame('GlobalLoss', 'Every nation has been eliminated.');
      }
    }
    return;
  }

  if (deps.hasPolicy(player, 'p_strategic_reserve') && player.cardStorage['strategic_reserve'] > 0) {
    player.resources.natural++;
    player.cardStorage['strategic_reserve']--;
  }

  if (deps.hasPolicy(player, 'px_food_reserve') && player.resources.natural <= 2) {
    player.resources.natural++;
  }

  let popTiles = 0;
  for (const tile of Object.values(state.board)) {
    if (tile.ownerId !== activeId) {
      continue;
    }

    if (state.delayedEffects.some((effect) => effect.type === 'ProductionBlock' && effect.payload.tileId === tile.id)) {
      continue;
    }

    let resourceType: 'natural' | 'population' | 'technology' | null = null;
    if (tile.resourcePrefix === 'NaturalResource') resourceType = 'natural';
    if (tile.resourcePrefix === 'Population') {
      resourceType = 'population';
      popTiles++;
    }
    if (tile.resourcePrefix === 'Technology') resourceType = 'technology';

    if (resourceType) {
      const surgeIdx = state.delayedEffects.findIndex((effect) => effect.type === 'MarketSurge' && effect.payload.targetPlayerId === activeId);
      if (surgeIdx !== -1) {
        const thiefId = state.delayedEffects[surgeIdx].payload.thiefId;
        const thief = state.players[thiefId];
        if (thief) {
          thief.resources[resourceType]++;
          state.delayedEffects.splice(surgeIdx, 1);
          continue;
        }
      }

      player.resources[resourceType]++;

      // Verdant Union faction perk
      if (player.countryId === 'verdant_union' && resourceType === 'natural' && !player.factionPerkUsedThisRound) {
        player.resources.natural++;
        player.factionPerkUsedThisRound = true;
      }

      if (resourceType === 'natural') {
        if (deps.hasPolicy(player, 'p_community_farms')) player.resources.natural++;
        if (deps.hasPolicy(player, 'p_green_grid')) player.resources.natural++;
      }
      if (resourceType === 'population' && deps.hasPolicy(player, 'px_urban_renewal')) {
        player.resources.population++;
      }
    }
  }

    const taxes = state.delayedEffects.filter((effect) => effect.type === 'ProductionTax' && effect.expiresRound > state.roundNumber);
  taxes.forEach((tax) => {
    player.resources.natural = Math.max(0, player.resources.natural - (tax.payload.amount || 1));
  });

  let upkeepReduction = deps.hasPolicy(player, 'p_clean_energy') ? 1 : 0;
  
  // Sanctuary League faction perk
  if (player.countryId === 'sanctuary_league' && !player.factionPerkUsedThisRound) {
    upkeepReduction += 1;
    player.factionPerkUsedThisRound = true;
  }

  const extraCost = deps.hasPolicy(player, 'p_green_grid') ? 1 : 0;
  const cost = Math.max(0, (Math.max(1, player.resources.population - popTiles) + extraCost) - upkeepReduction);
  const rationed = player.oncePerRoundActionsUsed.includes('rationing') ? 2 : 0;
  player.resources.natural = Math.max(0, player.resources.natural - Math.max(0, cost - rationed));

  deps.enforceSupportLimits(activeId);
  deps.checkCollapse(activeId);

  if (player.isCollapsed) {
    player.collapseTurns++;
    if (player.collapseTurns >= 2) {
      deps.addAnnouncement('elimination', `${player.name} has been eliminated from the game.`, { actorId: activeId });
      removePlayerFromPlay(state, activeId);
      if (state.turnOrder.length === 0) {
        deps.finishGame('GlobalLoss', 'Every nation has been eliminated.');
      }
      return;
    }
  } else {
    player.collapseTurns = 0;
  }
}

export function resolveRefuelPhase(state: GameState, playerId: string, deps: PhaseFlowDeps): void {
  const player = state.players[playerId];
  if (!player) {
    return;
  }

  deps.refillHand(playerId);
  player.hasPlayedMainActionThisTurn = false;
  state.roundAPGained[playerId] = { ownTurn: 0, opponentTurn: 0 };
  state.currentTurnIndex++;

  if (state.currentTurnIndex >= state.turnOrder.length) {
    // Record history [NEW]
    state.stabilityHistory.push(state.globalStability);
    Object.values(state.players).forEach(p => {
      if (!state.apHistory[p.id]) state.apHistory[p.id] = [];
      state.apHistory[p.id].push(p.advancementPoints);
    });

    state.currentTurnIndex = 0;
    state.roundNumber++;
    processWorldEvent(state, deps);
    cleanupRound(state, deps);
  }
}

export function processWorldEvent(state: GameState, deps: PhaseFlowDeps): void {
  const event = deps.rngPick(WORLD_EVENTS);
  state.currentWorldEvent = { name: event.name, description: event.description };
  deps.addAnnouncement('event', `World event revealed: ${event.name}. ${event.description}`, {});

  resolveEventEffect(state, event, deps);
  if (state.globalStability <= 3) {
    const alternateEvents = WORLD_EVENTS.filter((candidate) => candidate.id !== event.id);
    const followUpEvent = alternateEvents.length > 0 ? deps.rngPick(alternateEvents) : event;
    state.currentWorldEvent = { name: followUpEvent.name, description: followUpEvent.description };
    deps.addAnnouncement('event', `Secondary world event revealed: ${followUpEvent.name}. ${followUpEvent.description}`, {});
    resolveEventEffect(state, followUpEvent, deps);
  }

  for (const playerId of state.turnOrder) {
    deps.enforceSupportLimits(playerId);
    deps.checkCollapse(playerId);
  }
}

export function resolveEventEffect(state: GameState, event: WorldEvent, deps: PhaseFlowDeps): void {
  const leader = Object.values(state.players).sort((a, b) => b.advancementPoints - a.advancementPoints)[0]?.id;

  for (const player of Object.values(state.players)) {
    let ignoreLoss = false;

    if (state.currentTurnIndex === 0 && state.phase === TURN_PHASE.REFUEL) {
      if (Object.values(state.players).some((other) => deps.hasPolicy(other, 'p_carbon_budget')) && player.id !== leader) {
        ignoreLoss = true;
      }
    }

    if (deps.hasPolicy(player, 'p_resilience_infra') && !player.oncePerRoundActionsUsed.includes('resilience_cancel')) {
      ignoreLoss = true;
      player.oncePerRoundActionsUsed.push('resilience_cancel');
    }
    if (deps.hasPolicy(player, 'px_seed_vault') && player.resources.natural > 0) {
      player.resources.natural--;
      ignoreLoss = true;
    }

    if (event.id === 'e_drought' && !ignoreLoss) {
      const count = Object.values(state.board).filter((tile) => tile.ownerId === player.id && tile.resourcePrefix === 'NaturalResource').length;
      if (count < 2) player.resources.natural = Math.max(0, player.resources.natural - 1);
    }
    if (event.id === 'e_flood' && !ignoreLoss) {
      if (player.resources.technology >= 1) player.resources.technology--;
      else {
        const tile = Object.values(state.board).find((boardTile) => boardTile.ownerId === player.id && boardTile.id !== 'home');
        if (tile) tile.ownerId = null;
      }
    }
    if (event.id === 'e_pandemic' && !ignoreLoss) {
      const reduction = deps.hasPolicy(player, 'p_public_health') ? 0 : 1;
      player.resources.population = Math.max(0, player.resources.population - reduction);
    }
    if (event.id === 'e_econ_shock' && !ignoreLoss) {
      if (player.resources.technology < 3) {
        player.resources.technology = Math.max(0, player.resources.technology - 1);
        player.advancementPoints = Math.max(0, player.advancementPoints - 1);
      }
    }
    if (event.id === 'e_supply_chain' && !ignoreLoss) {
      if (player.resources.natural >= 1) player.resources.natural--;
      else player.oncePerRoundActionsUsed.push('no_trade');
    }
    if (event.id === 'e_heatwave' && !ignoreLoss) {
      player.resources.natural = Math.max(0, player.resources.natural - 1);
    }
    if (event.id === 'e_power_grid' || event.id === 'e_grid_blackout') {
        state.delayedEffects.push({ id: 'tax', type: 'ProductionTax', expiresRound: state.roundNumber + 2, payload: { resType: 'NaturalResource', amount: 1 } });
    }
    if (event.id === 'e_protest' && player.advancementPoints >= 6) {
      if (player.resources.natural > 0) player.resources.natural--; else player.advancementPoints--;
    }
    if (event.id === 'e_civil_unrest' && player.resources.population > player.resources.technology) {
      if (player.resources.natural > 0) player.resources.natural--; else player.resources.population--;
    }
    if (event.id === 'e_debt_spiral' && player.resources.natural < 3) {
      player.advancementPoints = Math.max(0, player.advancementPoints - 1);
      player.oncePerRoundActionsUsed.push('no_selfish');
    }
    if (event.id === 'e_insurance_collapse' && player.activePolicies.length >= 2) {
      player.activePolicies.shift();
    }

    if (event.id === 'e_polar_melt' && !ignoreLoss) {
      if (player.resources.natural > 0) player.resources.natural--;
      else {
        const tile = Object.values(state.board).find((boardTile) => boardTile.ownerId === player.id && boardTile.resourcePrefix === 'NaturalResource');
        if (tile) tile.ownerId = null;
      }
    }
    if (event.id === 'e_trade_embargo') {
      player.oncePerRoundActionsUsed.push('embargo_upcharge');
    }
    if (event.id === 'e_ceasefire') {
      player.oncePerRoundActionsUsed.push('ceasefire');
    }
    if (event.id === 'e_breakthrough' && player.resources.technology >= 4) {
      deps.applyAP(player.id, 1);
    }
    if (event.id === 'e_black_market') {
      deps.sendRequest(player.id, { type: 'BlackMarket', toPlayerId: player.id });
    }
    if (event.id === 'e_grassroots') {
      deps.sendRequest(player.id, { type: 'Grassroots', toPlayerId: player.id });
    }
    if (event.id === 'e_refugee_wave') {
      const minPopulation = Math.min(...Object.values(state.players).map((other) => other.resources.population));
      if (player.resources.population === minPopulation) {
        deps.sendRequest(player.id, { type: 'Migration', toPlayerId: player.id });
      }
    }
    if (event.id === 'e_infra_fail') {
      deps.sendRequest(player.id, { type: 'Audit', toPlayerId: player.id });
    }
  }

  if (event.id === 'e_migration_surge') {
    const sorted = Object.values(state.players).sort((a, b) => b.advancementPoints - a.advancementPoints);
    if (sorted.length > 0) {
      const target = Object.values(state.players).find((other) => other.id !== sorted[0].id);
      if (target && sorted[0].resources.population > 0) {
        sorted[0].resources.population--;
        target.resources.population++;
      } else {
        Object.values(state.players).forEach((player) => deps.applyAP(player.id, 1));
      }
    }
  }

  if (event.id === 'e_climate_accord') deps.modifyStability(1);
  if (event.id === 'e_resource_discovery') Object.values(state.players).forEach((player) => player.resources.natural++);
  if (event.id === 'e_recon_grant') {
    const sorted = Object.values(state.players).sort((a, b) => a.advancementPoints - b.advancementPoints);
    if (sorted.length > 0) {
      sorted[0].resources.technology += 2;
      deps.applyAP(sorted[0].id, 1);
    }
  }
  if (event.id === 'e_green_prize') {
    const sorted = Object.values(state.players).sort((a, b) => a.resources.technology - b.resources.technology);
    if (sorted.length > 0) {
      sorted[0].resources.technology += 2;
      deps.applyAP(sorted[0].id, 1);
      Object.values(state.players).forEach((player) => {
        if (player.id !== sorted[0]?.id && player.resources.technology >= 4) player.resources.technology++;
      });
    }
  }
  if (event.id === 'e_global_solidarity') {
    const participants = Object.values(state.players).filter((player) => player.resources.natural >= 1);
    if (participants.length >= Math.ceil(Object.keys(state.players).length / 2)) {
      Object.values(state.players).forEach((player) => {
        if (player.resources.natural >= 1) {
          player.resources.natural--;
          deps.applyAP(player.id, 1);
        }
      });
      deps.modifyStability(2);
    } else {
      Object.values(state.players).forEach((player) => {
        if (player.resources.natural < 1) player.advancementPoints = Math.max(0, player.advancementPoints - 1);
      });
    }
  }
  if (event.id === 'e_breakthrough') {
    const qualifiers = Object.values(state.players).filter((player) => player.resources.technology >= 4).length;
    if (qualifiers >= Math.ceil(Object.keys(state.players).length / 2)) deps.modifyStability(2);
  }
}

export function cleanupRound(state: GameState, deps: PhaseFlowDeps): void {
  state.delayedEffects = state.delayedEffects.filter((effect) => {
    if (effect.expiresRound <= state.roundNumber) {
      const player = state.players[effect.payload.playerId];
      if ((effect.type === 'ResourceGain' || effect.type === 'axial_burn') && player) {
        player.resources.natural += effect.payload.natural || 2;
        if (effect.payload.ap) deps.applyAP(player.id, effect.payload.ap);
      }
      if (effect.type === 'ExtraDraw' && player) {
        const card = deps.drawCard(player.id);
        if (card) {
          deps.addAnnouncement('event', `${player.name} drew an extra card from a delayed effect.`, {});
        }
      }
      if (effect.type === 'Debt' && player) {
        const to = state.players[effect.payload.to];
        const resource = deps.mapRes(effect.payload.resType);
        if (player.resources[resource] >= 2) {
          player.resources[resource] -= 2;
          if (to) to.resources[resource] += 2;
        } else {
          player.advancementPoints = Math.max(0, player.advancementPoints - 1);
        }
      }
      return false;
    }
    return true;
  });

  for (const player of Object.values(state.players)) {
    player.oncePerRoundActionsUsed = [];
    player.factionPerkUsedThisRound = false;

    if (deps.hasPolicy(player, 'p_universal_schooling') && state.globalStability >= 4 && player.roundFlags.coopPlayed) {
      deps.applyAP(player.id, 1);
    }
    if (deps.hasPolicy(player, 'px_rural_broadband')) {
      const types = new Set(Object.values(state.board).filter((tile) => tile.ownerId === player.id).map((tile) => tile.resourcePrefix).filter(Boolean));
      if (types.size >= 3) deps.applyAP(player.id, 1);
    }
    if (deps.hasPolicy(player, 'px_urban_renewal')) {
      const types = new Set(Object.values(state.board).filter((tile) => tile.ownerId === player.id).map((tile) => tile.resourcePrefix).filter(Boolean));
      if (types.size >= 3) {
        const count = Object.values(state.board).filter((tile) => tile.ownerId === player.id).length;
        if (count >= 4) deps.applyAP(player.id, 1);
      }
    }

    player.roundFlags = { coopPlayed: false, selfishPlayed: false, tradesDone: 0, tilesAnnexed: 0, popRecovered: 0 };
  }

  delete state.cardStorage['played_card_this_turn'];
  delete state.cardStorage['resource_changed_this_turn'];
  delete state.cardStorage['grassroots_spent'];
  state.stabilityRiseThisRound = 0;
  state.coopCardsPlayedThisRound = 0;
}

export function checkMilestones(state: GameState, deps: PhaseFlowDeps): void {
  Object.keys(state.players).forEach((playerId) => {
    const player = state.players[playerId];

    if (!state.milestones['ms_food'].completed && Object.values(state.board).filter((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'NaturalResource').length >= 3 && player.resources.natural >= 6) {
      state.milestones['ms_food'].completed = true;
      state.milestones['ms_food'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Food and Water Security" milestone!`, { actorId: playerId });
    }

    if (!state.milestones['ms_education'].completed && player.resources.technology >= 6) {
      state.milestones['ms_education'].completed = true;
      state.milestones['ms_education'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Quality Education" milestone!`, { actorId: playerId });
    }

    if (!state.milestones['ms_health'].completed && player.roundFlags.popRecovered >= 2) {
      state.milestones['ms_health'].completed = true;
      state.milestones['ms_health'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Public Health and Well-Being" milestone!`, { actorId: playerId });
    }

    const ownedTiles = Object.values(state.board).filter((tile) => tile.ownerId === playerId);
    const types = new Set(ownedTiles.map((tile) => tile.resourcePrefix).filter(Boolean));
    if (!state.milestones['ms_infra'].completed && ownedTiles.length >= 4 && types.size >= 3) {
      state.milestones['ms_infra'].completed = true;
      state.milestones['ms_infra'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Sustainable Infrastructure" milestone!`, { actorId: playerId });
    }

    if (!state.milestones['ms_climate'].completed && player.roundFlags.coopPlayed && state.coopCardsPlayedThisRound >= 2 && state.stabilityRiseThisRound >= 1) {
      state.milestones['ms_climate'].completed = true;
      state.milestones['ms_climate'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Climate Action" milestone!`, { actorId: playerId });
    }

    if (!state.milestones['ms_partnership'].completed && player.roundFlags.tradesDone >= 3) {
      state.milestones['ms_partnership'].completed = true;
      state.milestones['ms_partnership'].completedBy = playerId;
      deps.applyAP(playerId, 1, true);
      deps.addAnnouncement('milestone', `${player.name} completed "Equity and Partnership" milestone!`, { actorId: playerId });
    }
  });
}

export function checkVictory(state: GameState, deps: PhaseFlowDeps): void {
  const threshold = state.config.victoryThresholdBase + (state.turnOrder.length * state.config.victoryThresholdPerPlayer);
  const totalAP = Object.values(state.players).reduce((sum, player) => sum + player.advancementPoints, 0);
  const milestonesWon = Object.values(state.milestones).filter((milestone) => milestone.completed).length;

  if (totalAP >= threshold && state.globalStability > 0 && milestonesWon >= state.config.sdgMilestonesRequired) {
    state.status = GAME_STATUS.FINISHED;
    deps.finishGame('Players', `The Victory Threshold of ${threshold} AP was met with ${totalAP} AP.`);
    return;
  }

  if (state.globalStability <= 0) {
    state.status = GAME_STATUS.FINISHED;
    deps.finishGame('GlobalLoss', 'Global stability completely collapsed.');
    return;
  }

  if (state.turnOrder.length > 0 && Object.values(state.players).every((player) => player.isCollapsed)) {
    state.status = GAME_STATUS.FINISHED;
    deps.finishGame('GlobalLoss', 'All nations have collapsed due to lack of resources.');
  }
}

function removePlayerFromPlay(state: GameState, playerId: string): void {
  const player = state.players[playerId];
  if (!player) return;

  if (state.status === GAME_STATUS.SETUP) {
    const setupOrder = state.setupOrder ?? [];
    const setupIdx = setupOrder.indexOf(playerId);
    if (setupIdx !== -1) {
      setupOrder.splice(setupIdx, 1);
      let nextSetupActiveIndex = state.setupActiveIndex;
      if (nextSetupActiveIndex !== null && nextSetupActiveIndex !== undefined) {
        if (nextSetupActiveIndex > setupIdx) {
          nextSetupActiveIndex--;
        }
        if (nextSetupActiveIndex >= setupOrder.length) {
          nextSetupActiveIndex = setupOrder.length === 0 ? null : setupOrder.length - 1;
        }
        state.setupActiveIndex = nextSetupActiveIndex;
      }
    }
  }

  Object.values(state.board).forEach((tile) => {
    if (tile.ownerId === playerId) {
      tile.ownerId = null;
    }
  });

  state.pendingRequests = state.pendingRequests.filter((request) => request.fromPlayerId !== playerId && request.toPlayerId !== playerId);
  state.delayedEffects = state.delayedEffects.filter((effect) => {
    const payload = effect.payload || {};
    return payload.playerId !== playerId
      && payload.targetPlayerId !== playerId
      && payload.from !== playerId
      && payload.to !== playerId;
  });

  delete state.players[playerId];
  delete state.roundAPGained[playerId];

  const idx = state.turnOrder.indexOf(playerId);
  if (idx !== -1) {
    state.turnOrder.splice(idx, 1);
    if (state.currentTurnIndex > idx) {
      state.currentTurnIndex--;
    }
    if (state.currentTurnIndex >= state.turnOrder.length) {
      state.currentTurnIndex = 0;
    }
  }

  const quickWindowIndex = state.quickWindowOrder.indexOf(playerId);
  if (quickWindowIndex !== -1) {
    state.quickWindowOrder.splice(quickWindowIndex, 1);
    if (state.quickWindowActiveIndex !== null) {
      if (state.quickWindowActiveIndex > quickWindowIndex) {
        state.quickWindowActiveIndex--;
      }
      if (state.quickWindowActiveIndex >= state.quickWindowOrder.length) {
        state.quickWindowActiveIndex = null;
      }
    }
  }

  if (state.phase === TURN_PHASE.QUICK_WINDOW && (state.quickWindowActiveIndex === null || state.quickWindowOrder.length === 0)) {
    state.quickWindowOrder = [];
    state.quickWindowActiveIndex = null;
    state.phase = TURN_PHASE.UPKEEP;
  }
}
