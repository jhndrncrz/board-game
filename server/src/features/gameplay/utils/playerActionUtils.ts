import { Player } from '@board-game/shared';
import { ALL_CARDS } from '../data/cardRegistry';

export function normalizeTradePayload(payload: Record<string, number> | undefined): Record<string, number> {
  if (!payload) {
    return {};
  }

  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (!Number.isFinite(value)) {
      continue;
    }
    const amount = Math.max(0, Math.floor(value));
    if (amount > 0) {
      result[key] = amount;
    }
  }
  return result;
}

export function canAffordOffer(player: Player, offer: Record<string, number>): boolean {
  const natural = offer.natural || offer.NaturalResource || 0;
  const population = offer.population || offer.Population || 0;
  const technology = offer.technology || offer.Technology || 0;

  return natural <= player.resources.natural
    && population <= player.resources.population
    && technology <= player.resources.technology;
}

export function getBaseCardId(id: string): string {
  const direct = ALL_CARDS.find((card) => id === card.id);
  if (direct) {
    return direct.id;
  }

  const parts = id.split('_');
  if (parts.length > 1) {
    const candidate = parts.slice(0, parts.length - 1).join('_');
    const cardBase = ALL_CARDS.find((card) => card.id === candidate);
    if (cardBase) {
      return cardBase.id;
    }
  }

  return id;
}

export function hasPolicy(player: Player, baseId: string): boolean {
  return player.activePolicies.some((policy) => getBaseCardId(policy.id) === baseId);
}

export function getMigrationPolicyType(player: Player): string | null {
  if (hasPolicy(player, 'p_climate_mgr')) return 'p_climate_mgr';
  if (hasPolicy(player, 'px_open_borders')) return 'px_open_borders';
  if (hasPolicy(player, 'p_migration_accord')) return 'p_migration_accord';
  return null;
}

export function mapResourceKey(resource: string): 'natural' | 'population' | 'technology' {
  const low = resource.toLowerCase();
  if (low === 'naturalresource' || low === 'natural') return 'natural';
  return low as 'natural' | 'population' | 'technology';
}
