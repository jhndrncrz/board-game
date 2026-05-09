import { Card, ClientAction, GameAnnouncement, GameState, Player, ResourceType } from '@board-game/shared';

interface CardEffectDeps {
  getBaseId: (id: string) => string;
  annexTile: (playerId: string, tileId: string, free?: boolean) => void;
  contestTile: (playerId: string, tileId: string) => void;
  sendRequest: (fromId: string, request: any) => void;
  modifyResources: (playerId: string, changes: Partial<Record<'natural' | 'population' | 'technology', number>>) => void;
  applyAP: (playerId: string, amount: number, bypassCap?: boolean) => void;
  modifyStability: (amount: number) => void;
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
  drawCard: (playerId?: string) => Card | null;
  enforceSupportLimits: (playerId: string) => void;
  hasPolicy: (player: Player, baseId: string) => boolean;
  mapRes: (resource: string) => 'natural' | 'population' | 'technology';
}

export function executeCardEffect(
  state: GameState,
  playerId: string,
  card: Card,
  action: any,
  deps: CardEffectDeps,
): void {
  const player = state.players[playerId];
  const realBase = deps.getBaseId(card.id);

  switch (realBase) {
    case 'p_community_farms':
    case 'p_universal_schooling':
    case 'p_clean_energy':
    case 'p_public_health':
    case 'p_circular_economy':
    case 'p_research_consortium':
    case 'p_equal_access':
    case 'p_migration_accord':
    case 'p_regional_coop':
    case 'p_resilience_infra':
    case 'p_carbon_budget':
    case 'p_green_grid':
    case 'p_labor_mobility':
    case 'p_open_science':
    case 'p_common_market':
    case 'p_climate_mgr':
    case 'p_strategic_reserve':
    case 'px_composting':
    case 'px_water_auth':
    case 'px_open_borders':
    case 'px_public_transit':
    case 'px_insurance':
    case 'px_child_care':
    case 'px_coop_banking':
    case 'px_seed_vault':
    case 'px_microgrids':
    case 'px_data_commons':
    case 'px_rural_broadband':
    case 'px_literacy':
    case 'px_anti_corruption':
    case 'px_just_transition':
    case 'px_intercity_rail':
    case 'px_procurement':
    case 'px_fisheries':
    case 'px_worker_ownership':
    case 'px_food_reserve':
    case 'px_civic_delib':
    case 'px_urban_renewal':
      break;

    case 'a_annex':
      deps.annexTile(playerId, action.targetTileId);
      deps.addAnnouncement('territory', `${player.name} annexed a territory.`, { actorId: playerId });
      break;
    case 'a_border_push':
      deps.annexTile(playerId, action.targetTileId, true);
      deps.applyAP(playerId, 1);
      deps.addAnnouncement('territory', `${player.name} aggressively pushed their borders.`, { actorId: playerId });
      break;
    case 'a_fair_exchange':
      deps.sendRequest(playerId, { type: 'TradeMission', toPlayerId: action.targetPlayerId });
      deps.addAnnouncement('trade', `${player.name} initiated a fair exchange with ${state.players[action.targetPlayerId]?.name}.`, { actorId: playerId, targetId: action.targetPlayerId });
      break;
    case 'a_disruption':
      deps.sendRequest(playerId, { type: 'Seize', toPlayerId: action.targetPlayerId, payload: { amount: 1 } });
      break;
    case 'a_conflict':
      deps.contestTile(playerId, action.targetTileId);
      deps.addAnnouncement('territory', `${player.name} violently contested a territory!`, { actorId: playerId });
      break;
    case 'a_trade_caravan':
      deps.sendRequest(playerId, { type: 'Trade', toPlayerId: action.targetPlayerId, payload: { offer: action.offer || {}, request: action.request || {}, sourceCard: card.id } });
      break;
    case 'a_emergency_rationing':
      player.oncePerRoundActionsUsed.push('rationing');
      if (player.resources.natural <= 1) {
        deps.applyAP(playerId, 1);
        deps.addAnnouncement('action', `${player.name} gained AP from Emergency Rationing.`, { actorId: playerId });
      } else {
        deps.addAnnouncement('action', `${player.name} enacted Emergency Rationing.`, { actorId: playerId });
      }
      break;
    case 'a_pop_registry':
      if (player.resources.population >= 5) {
        deps.applyAP(playerId, 1);
        deps.addAnnouncement('action', `${player.name} gained AP thanks to high population!`, { actorId: playerId });
      } else {
        deps.modifyResources(playerId, { population: 1 });
        deps.addAnnouncement('action', `${player.name} gained 1 Population from Registry.`, { actorId: playerId });
      }
      break;
    case 'a_tech_grant': {
      const bonus = Object.values(state.board).some((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'Technology') ? 1 : 0;
      deps.modifyResources(playerId, { technology: 2 + bonus });
      deps.addAnnouncement('action', `${player.name} received a technology grant of ${2 + bonus} Tech.`, { actorId: playerId });
      break;
    }
    case 'a_relief_convoy':
      deps.sendRequest(playerId, { type: 'Aid', toPlayerId: action.targetPlayerId, payload: { amount: 2 } });
      break;
    case 'a_harvest':
      deps.modifyResources(playerId, { natural: 2 });
      state.delayedEffects.push({ id: `harvest_block_${Date.now()}`, type: 'ProductionBlock', expiresRound: state.roundNumber + 2, payload: { playerId, tileId: action.targetTileId } });
      deps.addAnnouncement('action', `${player.name} aggressively harvested resources!`, { actorId: playerId });
      break;
    case 'a_sabotage':
    case 'p49_sabotage':
      deps.sendRequest(playerId, { type: 'Sabotage', toPlayerId: action.targetPlayerId, payload: { tileId: action.targetTileId } });
      break;
    case 'a_sanction': {
      const target = state.players[action.targetPlayerId];
      if (target) {
        deps.modifyResources(action.targetPlayerId, { natural: -1 });
        target.advancementPoints = Math.max(0, target.advancementPoints - 1);
        deps.addAnnouncement('warning', `${player.name} sanctioned ${target.name}.`, { actorId: playerId, targetId: target.id });
      }
      break;
    }
    case 'a_loan':
      deps.sendRequest(playerId, { type: 'Loan', toPlayerId: action.targetPlayerId, payload: { type: action.resourceType } });
      break;
    case 'a_border_fort':
      state.delayedEffects.push({ id: 'fortify', type: 'Protection', expiresRound: state.roundNumber + 2, payload: { playerId, tileId: action.targetTileId } });
      deps.addAnnouncement('territory', `${player.name} fortified a border territory!`, { actorId: playerId });
      break;
    case 'a_redistribution':
      deps.sendRequest(playerId, { type: 'Gift', toPlayerId: action.targetPlayerId, payload: { resourceType: action.resourceType } });
      break;
    case 'a_census': {
      const count = Object.values(state.players).filter((other) => other.id !== playerId && other.resources.population < player.resources.population).length;
      deps.applyAP(playerId, Math.min(3, count));
      deps.addAnnouncement('action', `${player.name} leveraged population supremacy for AP!`, { actorId: playerId });
      break;
    }
    case 'ax_emergency_transfer':
      deps.sendRequest(playerId, { type: 'Trade', toPlayerId: action.targetPlayerId, payload: { offer: action.offer || {}, request: {}, sourceCard: card.id } });
      break;
    case 'ax_shadow_market':
      deps.sendRequest(playerId, { type: 'BlackMarket', toPlayerId: playerId });
      break;
    case 'ax_civic_drive':
      deps.sendRequest(playerId, { type: 'Grassroots', toPlayerId: playerId, payload: { amount: 1 } });
      break;
    case 'ax_survey':
      deps.applyAP(playerId, 1);
      deps.addAnnouncement('event', `${player.name} surveyed the future. The skies look unpredictable...`, { actorId: playerId });
      break;
    case 'ax_seize':
      deps.sendRequest(playerId, { type: 'Seize', toPlayerId: action.targetPlayerId });
      break;
    case 'ax_repair':
      deps.annexTile(playerId, action.targetTileId, true);
      {
        const prevLossIdx = state.delayedEffects.findIndex((effect) => effect.type === 'RecentTileLoss' && effect.payload.tileId === action.targetTileId);
        if (prevLossIdx !== -1) {
          deps.applyAP(playerId, 1);
          state.delayedEffects.splice(prevLossIdx, 1);
        }
      }
      break;
    case 'ax_water_rat':
      deps.applyAP(playerId, 1);
      player.oncePerRoundActionsUsed.push('water_rationing');
      deps.addAnnouncement('action', `${player.name} enacted Water Rationing to gain AP!`, { actorId: playerId });
      break;
    case 'ax_shelter_corridor':
      deps.addAnnouncement('action', `${player.name} established a shelter corridor.`, { actorId: playerId });
      break;
    case 'ax_debt_forgive':
      deps.sendRequest(playerId, { type: 'Trade', toPlayerId: action.targetPlayerId, payload: { offer: {}, request: {} } });
      break;
    case 'ax_trade_mission':
      deps.sendRequest(playerId, { type: 'TradeMission', toPlayerId: action.targetPlayerId, payload: { offer: action.offer || {}, request: action.request || {}, sourceCard: card.id } });
      break;
    case 'ax_burn':
      state.delayedEffects.push({ id: 'burn_gain', type: 'ResourceGain', expiresRound: state.roundNumber + 2, payload: { playerId, natural: 2, ap: 1 } });
      deps.addAnnouncement('action', `${player.name} initiated Burn the Boats for a future spike!`, { actorId: playerId });
      break;
    case 'ax_sprint':
      deps.modifyResources(playerId, { technology: 2 });
      if (Object.values(state.board).some((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'Technology')) {
        deps.applyAP(playerId, 1);
      }
      break;
    case 'ax_price_stab':
      deps.sendRequest(playerId, { type: 'Gift', toPlayerId: action.targetPlayerId, payload: { amount: 1, apBonus: true } });
      break;
    case 'ax_airlift':
      deps.sendRequest(playerId, { type: 'Aid', toPlayerId: action.targetPlayerId, payload: { amount: 2, mustSave: true } });
      break;
    case 'ax_summit':
      deps.sendRequest(playerId, { type: 'Summit', toPlayerId: action.targetPlayerId });
      break;
    case 'ax_audit':
      deps.sendRequest(playerId, { type: 'Audit', toPlayerId: action.targetPlayerId, payload: { tileId: action.targetTileId } });
      break;
    case 'ax_volunteer': {
      const types = new Set(Object.values(state.board).filter((tile) => tile.ownerId === playerId).map((tile) => tile.resourcePrefix).filter(Boolean));
      deps.applyAP(playerId, Math.min(3, types.size));
      break;
    }
    case 'ax_import':
      deps.modifyResources(playerId, { natural: 2 });
      if (!Object.values(state.board).some((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'NaturalResource')) {
        player.advancementPoints = Math.max(0, player.advancementPoints - 1);
      }
      break;
    case 'ax_exchange':
      deps.sendRequest(playerId, { type: 'Trade', toPlayerId: action.targetPlayerId, payload: { offer: action.offer || {}, request: action.request || {}, sourceCard: card.id } });
      break;
    case 'ax_cond_aid':
      deps.sendRequest(playerId, { type: 'Aid', toPlayerId: action.targetPlayerId, payload: { amount: 1, deferredAP: true } });
      break;
    case 'ax_nationalize':
      deps.annexTile(playerId, action.targetTileId, true);
      {
        const targetNat = state.players[state.board[action.targetTileId]?.ownerId || ''];
        if (targetNat) {
          targetNat.advancementPoints = Math.max(0, targetNat.advancementPoints - 1);
          deps.addAnnouncement('territory', `${player.name} nationalized assets from ${targetNat.name}.`, { actorId: playerId, targetId: targetNat.id });
        }
      }
      break;
    case 'ax_security':
      deps.addAnnouncement('warning', `${player.name} deployed security force to stabilize regions.`, { actorId: playerId });
      Object.values(state.players).forEach((otherPlayer) => deps.applyAP(otherPlayer.id, -1));
      break;
    case 'q_humanitarian':
      deps.applyAP(playerId, 1);
      deps.modifyStability(1);
      deps.addAnnouncement('action', `${player.name} executed a humanitarian response!`, { actorId: playerId });
      break;
    case 'q_shield':
      player.oncePerRoundActionsUsed.push('shield');
      deps.addAnnouncement('action', `${player.name} deployed Media Shield!`, { actorId: playerId });
      break;
    case 'q_innovation':
      player.oncePerRoundActionsUsed.push('innovation_refund');
      deps.applyAP(playerId, 1);
      deps.addAnnouncement('action', `${player.name} utilized Open Innovation!`, { actorId: playerId });
      break;
    case 'q_shelter':
      if (Object.values(state.board).some((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'Population')) {
        deps.applyAP(playerId, 1);
        deps.addAnnouncement('action', `${player.name} found refuge and gained AP!`, { actorId: playerId });
      }
      break;
    case 'q_leak':
      state.delayedEffects.push({ id: `leak_${Date.now()}`, type: 'PolicyLeak', expiresRound: state.roundNumber + 2, payload: { targetPlayerId: action.targetPlayerId } });
      break;
    case 'q_counter':
      state.delayedEffects.push({ id: `counter_${Date.now()}`, type: 'Counterproposal', expiresRound: state.roundNumber + 2, payload: { targetPlayerId: action.targetPlayerId } });
      break;
    case 'q_market':
      state.delayedEffects.push({ id: `market_${Date.now()}`, type: 'MarketSurge', expiresRound: state.roundNumber + 2, payload: { thiefId: playerId, targetPlayerId: action.targetPlayerId } });
      break;
    case 'q_grant':
    case 'q_hearing':
      deps.applyAP(playerId, 1);
      deps.modifyStability(1);
      if (realBase === 'q_hearing') {
        Object.values(state.players).forEach((otherPlayer) => {
          deps.sendRequest(otherPlayer.id, { type: 'Contribute', toPlayerId: otherPlayer.id, payload: { amount: 1, purpose: 'Stability', cardOwner: playerId } });
        });
      }
      break;
    case 'q_subsidy':
      deps.modifyResources(playerId, { technology: 1 });
      deps.applyAP(playerId, 1);
      if (!Object.values(state.board).some((tile) => tile.ownerId === playerId && tile.resourcePrefix === 'Technology')) deps.modifyStability(-1);
      break;
    case 'q_last_minute':
      player.oncePerRoundActionsUsed.push('reallocate');
      break;
    case 'qx_guarantee':
      deps.applyAP(playerId, 2);
      deps.modifyStability(1);
      deps.addAnnouncement('action', `${player.name} executed a sovereign guarantee for heavy AP!`, { actorId: playerId });
      break;
    case 'qx_last_stand':
      deps.applyAP(playerId, 1);
      deps.addAnnouncement('action', `${player.name} made a last stand!`, { actorId: playerId });
      break;
    case 'qx_influx':
      deps.sendRequest(playerId, { type: 'Gift', toPlayerId: action.targetPlayerId, payload: { amount: 1 } });
      break;
    case 'qx_audit_trail':
      state.delayedEffects.push({ id: 'ban', type: 'ActionBan', expiresRound: state.roundNumber + 2, payload: { playerId: action.targetPlayerId } });
      deps.addAnnouncement('warning', `${player.name} targeted ${state.players[action.targetPlayerId]?.name} with a deep audit block!`, { actorId: playerId, targetId: action.targetPlayerId });
      break;
    case 'qx_protest': {
      const targetProtest = state.players[action.targetPlayerId];
      if (targetProtest) {
        targetProtest.advancementPoints = Math.max(0, targetProtest.advancementPoints - 1);
        deps.addAnnouncement('warning', `${player.name} funded a proxy protest against ${targetProtest.name}!`, { actorId: playerId, targetId: targetProtest.id });
      }
      break;
    }
    case 'qx_vote':
      Object.values(state.players).forEach((otherPlayer) => {
        deps.sendRequest(otherPlayer.id, { type: 'Vote', toPlayerId: otherPlayer.id });
      });
      break;
    case 'qx_broadcast':
      Object.values(state.players).forEach((otherPlayer) => {
        deps.sendRequest(otherPlayer.id, { type: 'Contribute', toPlayerId: otherPlayer.id, payload: { amount: 1, purpose: 'Stability' } });
      });
      break;
    case 'qx_hotline': {
      const targetHotline = state.players[action.targetPlayerId];
      if (targetHotline) {
        deps.drawCard(action.targetPlayerId);
        deps.modifyStability(1);
        deps.addAnnouncement('event', `${player.name} opened a hotline with ${targetHotline.name}.`, { actorId: playerId, targetId: targetHotline.id });
      }
      break;
    }
    case 'qx_priority':
      state.delayedEffects.push({ id: 'draw_later', type: 'ExtraDraw', expiresRound: state.roundNumber + 2, payload: { playerId } });
      break;
    case 'qx_rollback':
      deps.modifyResources(playerId, { natural: 1 });
      deps.applyAP(playerId, 1);
      deps.addAnnouncement('action', `${player.name} aggressively rolled back regulations!`, { actorId: playerId });
      break;
    case 'qx_relay': {
      const targetRelay = state.players[action.targetPlayerId];
      if (targetRelay) {
        targetRelay.resources.technology++;
        state.cardStorage['resource_changed_this_turn'] = true;
        deps.applyAP(playerId, 1);
        deps.addAnnouncement('trade', `${player.name} provided relay support to ${targetRelay.name}.`, { actorId: playerId, targetId: targetRelay.id });
      }
      break;
    }
    case 'qx_override':
      deps.applyAP(playerId, 1);
      break;
    case 'qx_shipment':
      deps.sendRequest(playerId, { type: 'Gift', toPlayerId: action.targetPlayerId, payload: { amount: 1, resType: 'NaturalResource' } });
      deps.drawCard(playerId);
      break;
    case 'qx_backchannel':
      deps.sendRequest(playerId, { type: 'Trade', toPlayerId: action.targetPlayerId, payload: { offer: {}, request: {} } });
      break;
    case 'qx_reallocate':
      player.oncePerRoundActionsUsed.push('qx_reallocate_used');
      if (player.resources.population >= 1) {
        player.resources.population--;
        player.resources.technology++;
        state.cardStorage['resource_changed_this_turn'] = true;
      }
      break;
    case 'qx_whisper':
      deps.applyAP(playerId, 1);
      deps.applyAP(action.targetPlayerId, 1);
      deps.addAnnouncement('trade', `${player.name} and ${state.players[action.targetPlayerId]?.name || 'another nation'} exchanged a private signal of cooperation.`, { actorId: playerId, targetId: action.targetPlayerId });
      break;
    case 'qx_inspection':
      state.delayedEffects.push({ id: 'inspect', type: 'ProductionBlock', expiresRound: state.roundNumber + 2, payload: { tileId: action.targetTileId } });
      break;
    default:
      if (card.description.includes('Gain 2 Tech')) player.resources.technology += 2;
      if (card.description.includes('Gain 1 AP')) deps.applyAP(playerId, 1);
      if (card.description.includes('Gain 1 Pop')) player.resources.population += 1;
      if (card.description.includes('Stability +1')) deps.modifyStability(1);
      break;
  }
}
