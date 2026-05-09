import { Server, Socket } from 'socket.io';
import { ClientAction, ClientToServerEvents, ServerToClientEvents , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { GameManager } from '../gameplay/classes/GameManager';
import { SessionManager } from '../sessions/classes/SessionManager';
import { config } from '../../config';
import { GLOBAL_LOBBY_ROOM } from './constants/index';
import { normalizeActionType, validateAction } from './utils/validation';
import { RateLimiter } from './utils/rateLimiter';
import { emitActionBlocked } from './utils/actionFeedback';
import { SocketState } from './classes/SocketState';
import { SocketBroadcaster } from './classes/SocketBroadcaster';
import { handleLobbyAction } from './actions/lobbyActions';
import { handleGameAction } from './actions/gameActions';
import { GameAuditLogger } from './classes/GameAuditLogger';

export const setupSockets = (io: Server<ClientToServerEvents, ServerToClientEvents>) => {
  const gameManager = GameManager.getInstance();
  const sessionManager = new SessionManager();
  const rateLimiter = new RateLimiter();
  const socketState = new SocketState();
  const broadcaster = new SocketBroadcaster(io, gameManager, socketState);
  const auditLogger = new GameAuditLogger();

  io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
    console.log('Client connected:', socket.id);
    socket.join(GLOBAL_LOBBY_ROOM);
    socket.emit('lobby_directory', { type: 'LOBBY_DIRECTORY_UPDATE', rooms: gameManager.listRooms() });
    socket.emit('global_chat', { type: 'GLOBAL_CHAT_UPDATE', messages: socketState.getGlobalChatMessages() });

    socket.on('action', (action: ClientAction) => {
      const normalizedAction = normalizeActionType(action);
      auditLogger.actionReceived(socket.id, normalizedAction);

      if (!rateLimiter.isAllowed(socket.id)) {
        emitActionBlocked(socket, 'Rate limit exceeded. Slow down.');
        return;
      }

      const validationError = validateAction(normalizedAction);
      if (validationError) {
        emitActionBlocked(socket, validationError);
        auditLogger.actionRejected(socket.id, normalizedAction, validationError);
        return;
      }

      try {
        const wasHandledByLobbyRouter = handleLobbyAction({
          io,
          socket,
          action: normalizedAction,
          gameManager,
          sessionManager,
          socketState,
          broadcaster,
          auditLogger,
        });

        if (wasHandledByLobbyRouter) {
          return;
        }

        handleGameAction({
          io,
          socket,
          action: normalizedAction,
          gameManager,
          sessionManager,
          socketState,
          broadcaster,
          auditLogger,
        });
      } catch (error: any) {
        const message = error?.message || 'Unknown issue occurred';
        emitActionBlocked(socket, message);
        auditLogger.actionRejected(socket.id, normalizedAction, message);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);

      const roomId = socketState.getSocketRoomId(socket);
      const session = sessionManager.markDisconnected(socket.id);
      socketState.removeSocket(socket.id);

      if (roomId && roomId !== GLOBAL_LOBBY_ROOM) {
        const state = gameManager.getGameState(roomId);
        if (!state || state.status === GAME_STATUS.LOBBY || state.status === GAME_STATUS.SETUP) {
          gameManager.leaveRoom(roomId, socket.id);
          broadcaster.emitLobbyDirectory();
          auditLogger.syncGameEnd(roomId, gameManager.getGameState(roomId));
        }
      }

      if (session) {
        const state = gameManager.getGameState(session.roomId);
        if (state && state.status === GAME_STATUS.PLAYING) {
          const player = state.players[session.playerId];
          if (player) {
            gameManager.addChatMessage(
              session.roomId,
              'SYSTEM',
              `${player.name} has disconnected. They have ${Math.round(config.sessionTimeoutMs / 60000)} minutes to reconnect.`
            );
            broadcaster.broadcastFilteredState(session.roomId);
          }
        }
      }
    });
  });

};
