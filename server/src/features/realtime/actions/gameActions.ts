import { ClientAction, ClientToServerEvents, ServerToClientEvents , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { Server, Socket } from 'socket.io';
import { config } from '../../../config';
import { GameManager } from '../../gameplay/classes/GameManager';
import { SessionManager } from '../../sessions/classes/SessionManager';
import { sanitizeText } from '../utils/sanitize';
import { emitActionBlocked } from '../utils/actionFeedback';
import { SocketBroadcaster } from '../classes/SocketBroadcaster';
import { SocketState } from '../classes/SocketState';
import { GameAuditLogger } from '../classes/GameAuditLogger';

interface GameActionContext {
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  socket: Socket<ClientToServerEvents, ServerToClientEvents>;
  action: ClientAction;
  gameManager: GameManager;
  sessionManager: SessionManager;
  socketState: SocketState;
  broadcaster: SocketBroadcaster;
  auditLogger: GameAuditLogger;
}

export function handleGameAction(context: GameActionContext): void {
  const {
    io,
    socket,
    action,
    gameManager,
    sessionManager,
    socketState,
    broadcaster,
    auditLogger,
  } = context;

  const roomId = socketState.getSocketRoomId(socket);
  if (!roomId) {
    emitActionBlocked(socket, 'Not in a game room');
    return;
  }

  const state = gameManager.getGameState(roomId);
  if (!state) {
    emitActionBlocked(socket, 'Game not found');
    return;
  }

  const isHost = state.turnOrder[0] === socket.id;

  if (action.type === 'START_GAME') {
    if (!isHost) {
      emitActionBlocked(socket, 'Only the host can start the game');
      return;
    }

    const players = Object.values(state.players);
    if (players.length < 2) {
      emitActionBlocked(socket, 'At least 2 players are required to start');
      return;
    }

    if (!players.every((player) => player.isReady)) {
      emitActionBlocked(socket, 'All players must be ready to start');
      return;
    }

    gameManager.startGame(roomId);
    const latestState = gameManager.getGameState(roomId);
    if (latestState) {
      auditLogger.markGameStarted(roomId, latestState);
    }
    broadcaster.emitLobbyDirectory();
  } else if (action.type === 'KICK_PLAYER') {
    if (!isHost) {
      emitActionBlocked(socket, 'Only the host can remove players');
      return;
    }

    if (state.status !== GAME_STATUS.LOBBY) {
      emitActionBlocked(socket, 'Players can only be removed in the lobby');
      return;
    }

    if (action.targetPlayerId === socket.id) {
      emitActionBlocked(socket, 'You cannot remove yourself');
      return;
    }

    const targetPlayer = state.players[action.targetPlayerId];
    if (!targetPlayer) {
      emitActionBlocked(socket, 'Target player not found');
      return;
    }

    const targetSocket = io.sockets?.sockets?.get(action.targetPlayerId);
    targetSocket?.leave(roomId);
    socketState.clearSocketRoom(action.targetPlayerId);
    targetSocket?.emit('kicked', {
      roomId,
      message: 'You were removed from the lobby by the host',
    });

    sessionManager.removeSessionBySocket(action.targetPlayerId);
    gameManager.kickPlayerFromLobby(roomId, action.targetPlayerId);
    gameManager.addChatMessage(roomId, 'SYSTEM', `${targetPlayer.name} was removed by the host.`);
    broadcaster.emitLobbyDirectory();
  } else if (action.type === 'SET_ROOM_PRIVACY') {
    if (!isHost) {
      emitActionBlocked(socket, 'Only the host can update lobby privacy');
      return;
    }

    gameManager.updateRoomSettings(roomId, socket.id, {
      roomName: action.roomName,
      isLocked: action.isLocked,
      password: action.password,
      allowSpectators: action.allowSpectators,
    });
    broadcaster.emitLobbyDirectory();
  } else if (action.type === 'UPDATE_CONFIG') {
    if (!isHost) {
      emitActionBlocked(socket, 'Only the host can update game configuration');
      return;
    }

    gameManager.handleAction(roomId, socket.id, action);
  } else if (action.type === 'SEND_CHAT') {
    const sanitizedText = sanitizeText(action.text, config.maxChatLength);
    gameManager.addChatMessage(roomId, socket.id, sanitizedText);
  } else if (action.type === 'SEND_REACTION') {
    // Throttle the reaction
    const validEmojis = ['like', 'heart', 'laugh', 'wow', 'sad', 'angry'];
    if (validEmojis.includes(action.emoji)) {
      io.to(roomId).emit('reaction', {
        type: 'REACTION_EMITTED',
        playerId: socket.id,
        emoji: action.emoji,
        timestamp: Date.now()
      });
    }
    return; // Don't trigger a full state update or game manager handleAction
  } else if (action.type === 'TOGGLE_READY' || action.type === 'UPDATE_PROFILE') {
    if (action.type === 'UPDATE_PROFILE' && action.name) {
      action.name = sanitizeText(action.name, config.maxNameLength);
      if (gameManager.isUsernameTaken(roomId, action.name, socket.id)) {
        emitActionBlocked(socket, 'That username is already in use in this lobby');
        return;
      }
      socketState.setDisplayName(socket.id, action.name);
    }

    gameManager.handleAction(roomId, socket.id, action);
  } else {
    const setupAction = action.type === 'SELECT_COUNTRY' || action.type === 'CLAIM_SETUP_TILE';
    const canRunInSetup = state.status === GAME_STATUS.SETUP && setupAction;
    const canRunInPlaying = state.status === GAME_STATUS.PLAYING && !setupAction;

    if (!canRunInSetup && !canRunInPlaying) {
      emitActionBlocked(socket, state.status === GAME_STATUS.SETUP ? 'Setup in progress' : 'Game not started yet');
      return;
    }

    gameManager.handleAction(roomId, socket.id, action);
  }

  auditLogger.roomActionApplied(roomId, socket.id, action);
  broadcaster.broadcastFilteredState(roomId);
  auditLogger.syncGameEnd(roomId, gameManager.getGameState(roomId));
}
