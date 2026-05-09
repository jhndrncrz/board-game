import { GameAnnouncement, GameState, Player } from '@board-game/shared';

interface CheckCollapseDeps {
  addAnnouncement: (
    kind: GameAnnouncement['kind'],
    message: string,
    context?: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>>,
  ) => void;
}

interface SupportLimitDeps {
  hasPolicy: (player: Player, baseId: string) => boolean;
}

interface ModifyResourceDeps {
  enforceSupportLimits: (playerId: string) => void;
  checkCollapse: (playerId: string) => void;
}

export function checkCollapseAction(state: GameState, playerId: string, deps: CheckCollapseDeps): void {
  if (state.config.debugDisableCollapse) {
    return;
  }

  const player = state.players[playerId];
  if (!player) {
    return;
  }

  const wasCollapsed = player.isCollapsed;
  player.isCollapsed = player.resources.natural === 0 || player.resources.population === 0;

  if (!wasCollapsed && player.isCollapsed) {
    deps.addAnnouncement('collapse', `${player.name} has collapsed and must recover before elimination.`, { actorId: playerId });
  }

  if (wasCollapsed && !player.isCollapsed) {
    player.collapseTurns = 0;
    deps.addAnnouncement('collapse', `${player.name} has recovered from collapse.`, { actorId: playerId });
  }
}

export function enforceSupportLimitsAction(state: GameState, playerId: string, deps: SupportLimitDeps): void {
  if (state.config.debugDisableSupportLimits) {
    return;
  }

  const player = state.players[playerId];
  if (!player) {
    return;
  }

  let popTiles = 0;
  let techTiles = 0;

  Object.values(state.board).forEach((tile) => {
    if (tile.ownerId !== playerId) {
      return;
    }
    if (tile.resourcePrefix === 'Population') {
      popTiles++;
    }
    if (tile.resourcePrefix === 'Technology') {
      techTiles++;
    }
  });

  const techPopSupport = deps.hasPolicy(player, 'px_microgrids') ? techTiles : 0;
  const bonusPopSupport = deps.hasPolicy(player, 'px_child_care') ? 1 : 0;

  const popSupport = player.resources.natural + popTiles + techPopSupport + bonusPopSupport;
  let techSupport = player.resources.population + techTiles;

  if (deps.hasPolicy(player, 'p_open_science') && !player.oncePerRoundActionsUsed.includes('open_science_bypass')) {
    techSupport += 100;
    if (player.resources.technology > player.resources.population + techTiles) {
      player.oncePerRoundActionsUsed.push('open_science_bypass');
    }
  }

  if (player.resources.population > popSupport) {
    player.resources.population = popSupport;
  }
  if (player.resources.technology > techSupport) {
    player.resources.technology = techSupport;
  }
}

export function modifyResourcesAction(
  state: GameState,
  playerId: string,
  changes: Partial<Record<'natural' | 'population' | 'technology', number>>,
  deps: ModifyResourceDeps,
): void {
  const player = state.players[playerId];
  if (!player) {
    return;
  }

  if (changes.natural !== undefined) {
    player.resources.natural = Math.max(0, player.resources.natural + changes.natural);
  }
  if (changes.technology !== undefined) {
    player.resources.technology = Math.max(0, player.resources.technology + changes.technology);
  }

  if (changes.population !== undefined) {
    const oldValue = player.resources.population;
    player.resources.population = Math.max(0, player.resources.population + changes.population);
    if (changes.population > 0 && oldValue < player.resources.population) {
      player.roundFlags.popRecovered += player.resources.population - oldValue;
    }
  }

  state.cardStorage['resource_changed_this_turn'] = true;
  deps.enforceSupportLimits(playerId);
  deps.checkCollapse(playerId);
}
