import { GameState, GameAnnouncement , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

export interface PlayerLifecycleDeps {
  addAnnouncement?: (kind: GameAnnouncement['kind'], message: string, context?: any) => void;
  finishGame?: (winner: 'Players' | 'GlobalLoss', reason: string) => void;
}

export function removePlayerFromPlay(state: GameState, playerId: string): void {
  const player = state.players[playerId];
  if (!player) {
    return;
  }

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

  state.pendingRequests = state.pendingRequests.filter(
    (request) => request.fromPlayerId !== playerId && request.toPlayerId !== playerId,
  );
  state.delayedEffects = state.delayedEffects.filter((effect) => {
    const payload = effect.payload || {};
    return payload.playerId !== playerId
      && payload.targetPlayerId !== playerId
      && payload.from !== playerId
      && payload.to !== playerId;
  });

  delete state.players[playerId];
  delete state.roundAPGained[playerId];

  const turnIndex = state.turnOrder.indexOf(playerId);
  if (turnIndex !== -1) {
    state.turnOrder.splice(turnIndex, 1);
    if (state.currentTurnIndex > turnIndex) {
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

export function eliminatePlayer(state: GameState, playerId: string, deps: PlayerLifecycleDeps): void {
  const player = state.players[playerId];
  if (!player) return;

  deps.addAnnouncement?.('elimination', `${player.name} has been eliminated from the game.`, { actorId: playerId });
  removePlayerFromPlay(state, playerId);

  // Check if everyone is gone
  if (state.turnOrder.length === 0) {
    deps.finishGame?.('GlobalLoss', 'Every nation has been eliminated.');
  }
}

export function surrenderPlayer(state: GameState, playerId: string, deps: PlayerLifecycleDeps): boolean {
  if (state.status === GAME_STATUS.LOBBY || state.status === GAME_STATUS.FINISHED) return false;
  
  const player = state.players[playerId];
  if (!player) return false;

  deps.addAnnouncement?.('surrender', `${player.name} surrendered and left the game.`, { actorId: playerId });
  removePlayerFromPlay(state, playerId);

  if (state.turnOrder.length === 0) {
    deps.finishGame?.('GlobalLoss', 'All nations surrendered.');
  }

  return true;
}
