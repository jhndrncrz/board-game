import { ClientAction, ClientToServerEvents, ServerToClientEvents , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { Server, Socket } from 'socket.io';
import { config } from '../../../config';
import { GameManager } from '../../gameplay/classes/GameManager';
import { SessionManager } from '../../sessions/classes/SessionManager';
import { GLOBAL_LOBBY_ROOM } from '../constants/index';
import { sanitizeText } from '../utils/sanitize';
import { emitActionBlocked } from '../utils/actionFeedback';
import { SocketBroadcaster } from '../classes/SocketBroadcaster';
import { SocketState } from '../classes/SocketState';
import { GameAuditLogger } from '../classes/GameAuditLogger';

interface LobbyActionContext {
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  socket: Socket<ClientToServerEvents, ServerToClientEvents>;
  action: ClientAction;
  gameManager: GameManager;
  sessionManager: SessionManager;
  socketState: SocketState;
  broadcaster: SocketBroadcaster;
  auditLogger: GameAuditLogger;
}

export function handleLobbyAction(context: LobbyActionContext): boolean {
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

  switch (action.type) {
    case 'GET_LOBBY_DIRECTORY': {
      socket.emit('lobby_directory', { type: 'LOBBY_DIRECTORY_UPDATE', rooms: gameManager.listRooms() });
      return true;
    }

    case 'GLOBAL_CHAT': {
      const sanitizedText = sanitizeText(action.text, config.maxChatLength);
      const playerName = socketState.getDisplayName(socket.id);
      socketState.addGlobalChatMessage(socket.id, playerName, sanitizedText);
      broadcaster.emitGlobalChat();
      return true;
    }

    case 'LEAVE_ROOM': {
      const roomId = socketState.getSocketRoomId(socket);
      if (!roomId) {
        socket.join(GLOBAL_LOBBY_ROOM);
        socket.emit('lobby_directory', { type: 'LOBBY_DIRECTORY_UPDATE', rooms: gameManager.listRooms() });
        socket.emit('global_chat', { type: 'GLOBAL_CHAT_UPDATE', messages: socketState.getGlobalChatMessages() });
        return true;
      }

      socket.leave(roomId);
      socketState.clearSocketRoom(socket.id);
      gameManager.leaveRoom(roomId, socket.id);
      sessionManager.removeSessionBySocket(socket.id);
      socket.join(GLOBAL_LOBBY_ROOM);
      socket.emit('left_room', { roomId });
      socket.emit('global_chat', { type: 'GLOBAL_CHAT_UPDATE', messages: socketState.getGlobalChatMessages() });

      broadcaster.emitLobbyDirectory();
      broadcaster.broadcastFilteredState(roomId);
      auditLogger.syncGameEnd(roomId, gameManager.getGameState(roomId));
      return true;
    }

    case 'SURRENDER': {
      const roomId = socketState.getSocketRoomId(socket);
      if (!roomId) {
        emitActionBlocked(socket, 'Not in a game room');
        return true;
      }

      const state = gameManager.getGameState(roomId);
      if (!state) {
        emitActionBlocked(socket, 'Game not found');
        return true;
      }

      if (state.status === GAME_STATUS.LOBBY || state.status === GAME_STATUS.FINISHED) {
        emitActionBlocked(socket, 'Surrender is only available during an active match');
        return true;
      }

      gameManager.handleAction(roomId, socket.id, action);

      socket.leave(roomId);
      socketState.clearSocketRoom(socket.id);
      sessionManager.removeSessionBySocket(socket.id);
      socket.join(GLOBAL_LOBBY_ROOM);
      socket.emit('left_room', { roomId, surrendered: true });
      socket.emit('global_chat', { type: 'GLOBAL_CHAT_UPDATE', messages: socketState.getGlobalChatMessages() });

      broadcaster.emitLobbyDirectory();
      broadcaster.broadcastFilteredState(roomId);
      auditLogger.syncGameEnd(roomId, gameManager.getGameState(roomId));
      return true;
    }

    case 'CREATE_ROOM': {
      const existingRoomId = socketState.getSocketRoomId(socket);
      if (existingRoomId) {
        emitActionBlocked(socket, 'Leave your current lobby before creating a new one');
        return true;
      }

      const sanitizedName = sanitizeText(action.playerName, config.maxNameLength);
      socketState.setDisplayName(socket.id, sanitizedName);

      gameManager.createRoom(action.roomId, socket.id, sanitizedName, {
        roomName: action.roomName,
        isLocked: action.isLocked,
        password: action.password,
        allowSpectators: action.allowSpectators,
      });

      socket.leave(GLOBAL_LOBBY_ROOM);
      socket.join(action.roomId);
      socketState.setSocketRoom(socket.id, action.roomId);

      const token = sessionManager.createSession(socket.id, action.roomId);
      socket.emit('session', { token });

      broadcaster.emitLobbyDirectory();
      broadcaster.broadcastFilteredState(action.roomId);
      auditLogger.roomEvent(action.roomId, 'ROOM_CREATED', { hostId: socket.id });
      return true;
    }

    case 'JOIN_ROOM': {
      const existingRoomId = socketState.getSocketRoomId(socket);
      if (existingRoomId === action.roomId && gameManager.isPlayerInRoom(action.roomId, socket.id)) {
        emitActionBlocked(socket, 'You already joined this lobby');
        return true;
      }

      if (existingRoomId && existingRoomId !== action.roomId) {
        emitActionBlocked(socket, 'Leave your current lobby before joining another one');
        return true;
      }

      const sanitizedName = sanitizeText(action.playerName, config.maxNameLength);
      socketState.setDisplayName(socket.id, sanitizedName);

      if (action.asSpectator) {
        gameManager.addSpectator(action.roomId, socket.id);
        socket.leave(GLOBAL_LOBBY_ROOM);
        socket.join(action.roomId);
        socketState.setSocketRoom(socket.id, action.roomId);
        broadcaster.emitLobbyDirectory();
        broadcaster.broadcastFilteredState(action.roomId);
        auditLogger.roomEvent(action.roomId, 'SPECTATOR_JOINED', { socketId: socket.id });
        return true;
      }

      gameManager.joinRoom(action.roomId, socket.id, sanitizedName, action.password);
      socket.join(action.roomId);
      socketState.setSocketRoom(socket.id, action.roomId);
      socket.leave(GLOBAL_LOBBY_ROOM);

      const token = sessionManager.createSession(socket.id, action.roomId);
      socket.emit('session', { token });

      broadcaster.emitLobbyDirectory();
      broadcaster.broadcastFilteredState(action.roomId);
      auditLogger.roomEvent(action.roomId, 'PLAYER_JOINED', { socketId: socket.id });
      return true;
    }

    case 'RECONNECT': {
      const session = sessionManager.reconnect(action.token, socket.id);
      if (!session) {
        emitActionBlocked(socket, 'Invalid or expired session');
        return true;
      }

      socket.join(session.roomId);
      gameManager.remapPlayer(session.roomId, session.playerId, socket.id);
      socket.leave(GLOBAL_LOBBY_ROOM);
      socketState.setSocketRoom(socket.id, session.roomId);
      socketState.remapDisplayName(session.playerId, socket.id);

      const newToken = sessionManager.createSession(socket.id, session.roomId);
      socket.emit('session', { token: newToken });

      gameManager.addChatMessage(session.roomId, 'SYSTEM', 'A player has reconnected.');

      broadcaster.emitLobbyDirectory();
      broadcaster.broadcastFilteredState(session.roomId);
      auditLogger.roomEvent(session.roomId, 'PLAYER_RECONNECTED', {
        oldSocketId: session.playerId,
        newSocketId: socket.id,
      });
      return true;
    }

    case 'GET_GAME_HISTORY': {
      const history = auditLogger.getHistory();
      socket.emit('state_update', { type: 'GAME_HISTORY_UPDATE', history });
      return true;
    }

    default:
      return false;
  }
}
