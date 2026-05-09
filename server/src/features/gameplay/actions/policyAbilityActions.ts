import { GameState, GAME_STATUS, TURN_PHASE, GameAnnouncement } from '@board-game/shared';
import { getBaseCardId, mapResourceKey } from '../utils/playerActionUtils';

export interface PolicyAbilityDeps {
  addAnnouncement: (kind: GameAnnouncement['kind'], message: string, context?: any) => void;
  enforceSupportLimits: (playerId: string) => void;
}

export function useCardAbility(
  state: GameState,
  playerId: string,
  cardId: string,
  abilityId: string,
  payload: any,
  deps: PolicyAbilityDeps,
): void {
  const p = state.players[playerId];
  if (!p) return;

  const card = p.activePolicies.find(c => c.id === cardId || getBaseCardId(c.id) === cardId);
  if (!card) throw new Error('Policy not active');

  const baseId = getBaseCardId(card.id);
  
  switch (baseId) {
    case 'p_labor_mobility':
      if (abilityId === 'convert') {
        if (p.oncePerRoundActionsUsed.includes('labor_mobility')) throw new Error('Already used this round');
        const { from, to } = payload;
        if (from === 'Population' && to === 'Technology') {
          if (p.resources.population < 1) throw new Error('Insufficient Population');
          p.resources.population--;
          p.resources.technology += 2;
        } else if (from === 'Technology' && to === 'Population') {
          if (p.resources.technology < 1) throw new Error('Insufficient Technology');
          p.resources.technology--;
          p.resources.population += 2;
        } else {
          throw new Error('Invalid conversion');
        }
        p.oncePerRoundActionsUsed.push('labor_mobility');
        deps.addAnnouncement('system', `${p.name} used Labor Mobility to convert resources!`, { actorId: playerId });
        deps.enforceSupportLimits(playerId);
      }
      break;
    case 'q_last_minute':
      if (state.phase === TURN_PHASE.UPKEEP && abilityId === 'reallocate') {
        if (p.oncePerRoundActionsUsed.includes('last_minute_used')) throw new Error('Already used');
        const { from, to } = payload;
        const fKey = mapResourceKey(from);
        const tKey = mapResourceKey(to);
        if (p.resources[fKey] < 1) throw new Error('Insufficient resource');
        p.resources[fKey]--;
        p.resources[tKey]++;
        p.oncePerRoundActionsUsed.push('last_minute_used');
        deps.addAnnouncement('system', `${p.name} reallocated resources using Last-Minute Push!`, { actorId: playerId });
      }
      break;
  }
}
