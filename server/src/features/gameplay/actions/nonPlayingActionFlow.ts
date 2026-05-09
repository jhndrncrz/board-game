import { ClientAction, GameConfig, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

interface NonPlayingActionDeps {
  updateConfig: (config: Partial<GameConfig>) => void;
  handleSetupAction: (playerId: string, action: ClientAction) => void;
  addChatMessage: (playerId: string, text: string) => void;
}

export function handleNonPlayingAction(
  state: GameState,
  playerId: string,
  action: ClientAction,
  deps: NonPlayingActionDeps,
): boolean {
  if (state.status === GAME_STATUS.LOBBY) {
    switch (action.type) {
      case 'UPDATE_CONFIG':
          deps.updateConfig(action.config);
        break;
      case 'TOGGLE_READY': {
        const player = state.players[playerId];
        if (player) {
          player.isReady = !player.isReady;
        }
        break;
      }
      case 'UPDATE_PROFILE': {
        const player = state.players[playerId];
        if (player) {
          if (action.name) player.name = action.name;
          if (action.color) player.color = action.color;
          if (action.avatar) player.avatar = action.avatar;
        }
        break;
      }
      default:
        throw new Error('Game not started yet');
    }

    return true;
  }

  if (state.status === GAME_STATUS.SETUP) {
    if (action.type === 'SEND_CHAT') {
      deps.addChatMessage(playerId, action.text);
      return true;
    }

    if (action.type === 'SELECT_COUNTRY' || action.type === 'CLAIM_SETUP_TILE') {
      deps.handleSetupAction(playerId, action);
      return true;
    }

    throw new Error('Setup in progress. Select your country and claim starting tiles.');
  }

  return false;
}
