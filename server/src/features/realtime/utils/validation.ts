import { 
  ClientAction, 
  validateRoomName, 
  validatePassword, 
  validateNumberInRange, 
  validateUsername, 
  validateChatMessage,
  validateTradeResources,
  validateHexColor,
  validateRoomCode,
  validateId
} from '@board-game/shared';
import { config } from '../../../config';

const ACTION_ALIASES: Record<string, ClientAction['type']> = {
  CREATE_LOBBY: 'CREATE_ROOM',
  JOIN_LOBBY: 'JOIN_ROOM',
  LEAVE_LOBBY: 'LEAVE_ROOM',
  GET_LOBBIES: 'GET_LOBBY_DIRECTORY',
  SEND_GLOBAL_CHAT: 'GLOBAL_CHAT',
  SET_LOBBY_PRIVACY: 'SET_ROOM_PRIVACY',
};

export function normalizeActionType(action: any): any {
  if (!action || typeof action !== 'object' || typeof action.type !== 'string') {
    return action;
  }

  const normalizedType = ACTION_ALIASES[action.type] || action.type;
  if (normalizedType === action.type) {
    return action;
  }

  return { ...action, type: normalizedType };
}

export function validateAction(action: any): string | null {
  action = normalizeActionType(action);

  if (!action || typeof action !== 'object' || typeof action.type !== 'string') {
    return 'Invalid action format';
  }

  switch (action.type as ClientAction['type']) {
    case 'CREATE_ROOM': {
      const roomVal = validateRoomCode(action.roomId);
      if (!roomVal.isValid) return roomVal.error || 'Invalid room ID';
      const nameVal = validateUsername(action.playerName);
      if (!nameVal.isValid) return nameVal.error || 'Invalid player name';
      if (action.password && !validatePassword(action.password).isValid) return validatePassword(action.password).error || 'Invalid password';
      if (action.roomName !== undefined && !validateRoomName(action.roomName).isValid) return validateRoomName(action.roomName).error || 'Invalid room name';
      if (action.allowSpectators !== undefined && typeof action.allowSpectators !== 'boolean') return 'Invalid spectator flag';
      if (action.isLocked !== undefined && typeof action.isLocked !== 'boolean') return 'Invalid locked flag';
      break;
    }
    case 'JOIN_ROOM': {
      const roomVal = validateRoomCode(action.roomId);
      if (!roomVal.isValid) return roomVal.error || 'Invalid room ID';
      const nameVal = validateUsername(action.playerName);
      if (!nameVal.isValid) return nameVal.error || 'Invalid player name';
      if (action.password && !validatePassword(action.password).isValid) return validatePassword(action.password).error || 'Invalid password';
      if (action.asSpectator !== undefined && typeof action.asSpectator !== 'boolean') return 'Invalid spectator flag';
      break;
    }
    case 'GLOBAL_CHAT': {
      const chatVal = validateChatMessage(action.text);
      if (!chatVal.isValid) return chatVal.error || 'Invalid chat message';
      break;
    }
    case 'SET_ROOM_PRIVACY': {
      if (action.roomName !== undefined && !validateRoomName(action.roomName).isValid) return validateRoomName(action.roomName).error || 'Invalid room name';
      if (action.password !== undefined && action.password !== '' && !validatePassword(action.password).isValid) return validatePassword(action.password).error || 'Invalid password';
      if (action.allowSpectators !== undefined && typeof action.allowSpectators !== 'boolean') return 'Invalid spectator flag';
      if (action.isLocked !== undefined && typeof action.isLocked !== 'boolean') return 'Invalid locked flag';
      break;
    }
    case 'PLAY_CARD': {
      const cardVal = validateId(action.cardId, 'Card ID');
      if (!cardVal.isValid) return cardVal.error || 'Invalid card ID';
      break;
    }
    case 'DISCARD_CARD': {
      const cardVal = validateId(action.cardId, 'Card ID');
      if (!cardVal.isValid) return cardVal.error || 'Invalid card ID';
      break;
    }
    case 'ANNEX_TILE':
    case 'CONTEST_TILE': {
      const tileVal = validateId(action.tileId, 'Tile ID');
      if (!tileVal.isValid) return tileVal.error || 'Invalid tile ID';
      break;
    }
    case 'SEND_CHAT': {
      const chatVal = validateChatMessage(action.text);
      if (!chatVal.isValid) return chatVal.error || 'Invalid chat message';
      break;
    }
    case 'SEND_REACTION':
      if (!['like', 'heart', 'laugh', 'wow', 'sad', 'angry'].includes(action.emoji)) return 'Invalid emoji';
      break;
    case 'RESPOND_TO_REQUEST': {
      const reqVal = validateId(action.requestId, 'Request ID');
      if (!reqVal.isValid) return reqVal.error || 'Invalid request ID';
      if (typeof action.accept !== 'boolean') return 'Missing accept flag';
      break;
    }
    case 'UPDATE_CONFIG': {
      if (!action.config || typeof action.config !== 'object') return 'Missing config';
      
      const { config: cfg } = action;
      if (cfg.deckMode !== undefined && !['Sprint', 'Standard', 'Full'].includes(cfg.deckMode)) {
        return 'Invalid deck mode';
      }
      if (cfg.boardRadius !== undefined) {
        const val = validateNumberInRange(cfg.boardRadius, 2, 6, 'Board Radius');
        if (!val.isValid) return val.error || 'Invalid board radius';
      }
      if (cfg.startingStability !== undefined) {
        const val = validateNumberInRange(cfg.startingStability, 1, 8, 'Starting Stability');
        if (!val.isValid) return val.error || 'Invalid starting stability';
      }
      if (cfg.victoryThresholdBase !== undefined) {
        const val = validateNumberInRange(cfg.victoryThresholdBase, 1, 20, 'Victory Base AP');
        if (!val.isValid) return val.error || 'Invalid victory threshold';
      }
      if (cfg.sdgMilestonesRequired !== undefined) {
        const val = validateNumberInRange(cfg.sdgMilestonesRequired, 1, 6, 'Goal Milestones');
        if (!val.isValid) return val.error || 'Invalid milestones required';
      }
      
      delete action.config.debugDisableSupportLimits;
      delete action.config.debugDisableCollapse;
      delete action.config.debugDisableUpkeep;
      break;
    }
    case 'RECONNECT': {
      const tokenVal = validateId(action.token, 'Session Token');
      if (!tokenVal.isValid) return tokenVal.error || 'Invalid session token';
      break;
    }
    case 'UPDATE_PROFILE': {
      if (action.name !== undefined) {
        const nameVal = validateUsername(action.name);
        if (!nameVal.isValid) return nameVal.error || 'Invalid name';
      }
      if (action.color !== undefined) {
        const colorVal = validateHexColor(action.color);
        if (!colorVal.isValid) return colorVal.error || 'Invalid color format';
      }
      break;
    }
    case 'KICK_PLAYER': {
      const tgtVal = validateId(action.targetPlayerId, 'Target Player ID');
      if (!tgtVal.isValid) return tgtVal.error || 'Invalid target player';
      break;
    }
    case 'TRADE_RESOURCES': {
      if (!action.offer || typeof action.offer !== 'object') return 'Missing trade offer';
      if (!action.request || typeof action.request !== 'object') return 'Missing trade request';
      const tgtVal = validateId(action.targetPlayerId, 'Target Player ID');
      if (!tgtVal.isValid) return tgtVal.error || 'Invalid target player';
      const tradeVal = validateTradeResources(action.offer, action.request);
      if (!tradeVal.isValid) return tradeVal.error || 'Invalid trade';
      break;
    }
    case 'MIGRATE_POPULATION': {
      const tgtVal = validateId(action.targetPlayerId, 'Target Player ID');
      if (!tgtVal.isValid) return tgtVal.error || 'Invalid target player';
      break;
    }
    case 'SEND_REQUEST':
      return 'Direct request creation is not allowed';
    case 'SELECT_COUNTRY': {
      const countryVal = validateId(action.countryId, 'Country ID');
      if (!countryVal.isValid) return countryVal.error || 'Invalid country ID';
      break;
    }
    case 'CLAIM_SETUP_TILE': {
      const tileVal = validateId(action.tileId, 'Tile ID');
      if (!tileVal.isValid) return tileVal.error || 'Invalid tile ID';
      if (typeof action.asHome !== 'boolean') return 'Missing setup tile role';
      break;
    }
    case 'START_GAME':
    case 'GET_LOBBY_DIRECTORY':
    case 'LEAVE_ROOM':
    case 'SURRENDER':
    case 'TOGGLE_READY':
    case 'NEXT_PHASE':
    case 'PASS_QUICK_WINDOW':
    case 'GET_GAME_HISTORY':
    case 'USE_CARD_ABILITY':
      break;
    default:
      return `Unknown action type: ${action.type}`;
  }

  return null;
}
