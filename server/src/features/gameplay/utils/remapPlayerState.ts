import { GameState } from '@board-game/shared';

export function remapPlayerState(state: GameState, oldId: string, newId: string): void {
  if (!state.players[oldId]) {
    return;
  }

  const player = state.players[oldId];
  player.id = newId;
  state.players[newId] = player;
  delete state.players[oldId];

  const turnIdx = state.turnOrder.indexOf(oldId);
  if (turnIdx !== -1) {
    state.turnOrder[turnIdx] = newId;
  }

  if (state.roundAPGained[oldId]) {
    state.roundAPGained[newId] = state.roundAPGained[oldId];
    delete state.roundAPGained[oldId];
  }

  Object.values(state.board).forEach((tile) => {
    if (tile.ownerId === oldId) {
      tile.ownerId = newId;
    }
  });

  state.delayedEffects.forEach((effect) => {
    if (effect.payload?.playerId === oldId) effect.payload.playerId = newId;
    if (effect.payload?.targetPlayerId === oldId) effect.payload.targetPlayerId = newId;
    if (effect.payload?.from === oldId) effect.payload.from = newId;
    if (effect.payload?.to === oldId) effect.payload.to = newId;
  });

  state.pendingRequests.forEach((request) => {
    if (request.fromPlayerId === oldId) request.fromPlayerId = newId;
    if (request.toPlayerId === oldId) request.toPlayerId = newId;
  });

  Object.values(state.milestones).forEach((milestone) => {
    if (milestone.completedBy === oldId) milestone.completedBy = newId;
  });

  const quickWindowIndex = state.quickWindowOrder.indexOf(oldId);
  if (quickWindowIndex !== -1) {
    state.quickWindowOrder[quickWindowIndex] = newId;
  }

  if (state.hasPassedQuickWindow[oldId] !== undefined) {
    state.hasPassedQuickWindow[newId] = state.hasPassedQuickWindow[oldId];
    delete state.hasPassedQuickWindow[oldId];
  }
}
