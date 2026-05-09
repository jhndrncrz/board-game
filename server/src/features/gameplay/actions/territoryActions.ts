import { GameAnnouncement, GameState, Player } from '@board-game/shared';

interface TerritoryActionDeps {
  hasPolicy: (player: Player, baseId: string) => boolean;
  applyAP: (playerId: string, amount: number, bypassCap?: boolean) => void;
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
  enforceSupportLimits: (playerId: string) => void;
  checkCollapse: (playerId: string) => void;
  rngNextInt: (min: number, max: number) => number;
}

export function annexTileAction(
  state: GameState,
  playerId: string,
  tileId: string,
  deps: TerritoryActionDeps,
  free = false,
): void {
  const player = state.players[playerId];
  const tile = state.board[tileId];
  if (!player || !tile) {
    return;
  }

  if (tile.isHome) {
    throw new Error('Cannot target a home tile');
  }

  let cost = free ? 0 : 2;
  if (!free && deps.hasPolicy(player, 'p_regional_coop')) {
    cost = 1;
  }

  if (tile.ownerId || (!free && player.resources.natural < cost)) {
    return;
  }

  if (!free) {
    player.resources.natural -= cost;
  }

  tile.ownerId = playerId;
  player.roundFlags.tilesAnnexed++;

  const types = { natural: 0, population: 0, technology: 0 };
  Object.values(state.board).forEach((boardTile) => {
    if (boardTile.ownerId !== playerId || !boardTile.resourcePrefix) {
      return;
    }

    const key = boardTile.resourcePrefix.toLowerCase().replace('resource', '') as keyof typeof types;
    types[key]++;
  });

  const minVal = Math.min(...Object.values(types));
  if (tile.resourcePrefix) {
    const tileKey = tile.resourcePrefix.toLowerCase().replace('resource', '') as keyof typeof types;
    if (types[tileKey] === minVal) {
      deps.applyAP(playerId, 1);
    }
  }

  deps.addAnnouncement('territory', `${player.name} annexed tile ${tile.id}.`, { actorId: playerId, targetId: tile.id });
  deps.enforceSupportLimits(playerId);
}

export function contestTileAction(state: GameState, playerId: string, tileId: string, deps: TerritoryActionDeps): void {
  const attacker = state.players[playerId];
  const tile = state.board[tileId];
  if (!attacker || !tile) {
    return;
  }

  if (tile.isHome) {
    throw new Error('Cannot target a home tile');
  }

  if (!tile.ownerId || tile.ownerId === playerId || attacker.resources.population < 1) {
    return;
  }

  const defender = state.players[tile.ownerId];
  if (!defender) {
    return;
  }

  let atkRoll = deps.rngNextInt(1, 6);
  const defRoll = deps.rngNextInt(1, 6);
  const atkBonus = attacker.resources.technology > defender.resources.technology ? 1 : 0;

  // Frontier Accord faction perk (automatically reroll if it would fail)
  if (atkRoll + atkBonus <= defRoll && attacker.countryId === 'frontier_accord' && !attacker.factionPerkUsedThisRound) {
    atkRoll = deps.rngNextInt(1, 6);
    attacker.factionPerkUsedThisRound = true;
    deps.addAnnouncement('action', `${attacker.name} used their Frontier Accord perk to reroll their attack die.`, { actorId: playerId });
  }

  const finalAtk = atkRoll + atkBonus;

  if (finalAtk > defRoll) {
    tile.ownerId = playerId;
    deps.addAnnouncement('territory', `${attacker.name} contested ${tile.id} and took control of it.`, {
      actorId: playerId,
      targetId: tile.id,
    });
  } else {
    attacker.resources.population = Math.max(0, attacker.resources.population - 1);
    deps.addAnnouncement('territory', `${attacker.name} contested ${tile.id} but failed and lost 1 Population.`, {
      actorId: playerId,
      targetId: tile.id,
    });
  }

  deps.enforceSupportLimits(playerId);
  deps.checkCollapse(playerId);
}
