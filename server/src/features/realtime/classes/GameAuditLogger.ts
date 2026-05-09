import { ClientAction, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { logger } from '../../persistence/Database';

export class GameAuditLogger {
  private readonly finishedRooms = new Set<string>();

  actionReceived(socketId: string, action: ClientAction): void {
    console.info('[Audit] Socket action received', {
      socketId,
      actionType: action.type,
    });
  }

  actionRejected(socketId: string, action: ClientAction, reason: string): void {
    console.warn('[Audit] Socket action rejected', {
      socketId,
      actionType: action.type,
      reason,
    });
  }

  roomActionApplied(roomId: string, socketId: string, action: ClientAction): void {
    this.safeLogEvent(roomId, 'ROOM_ACTION_APPLIED', {
      socketId,
      actionType: action.type,
    });
  }

  roomEvent(roomId: string, eventType: string, payload: Record<string, unknown>): void {
    this.safeLogEvent(roomId, eventType, payload);
  }

  markGameStarted(roomId: string, state: GameState): void {
    this.finishedRooms.delete(roomId);

    try {
      logger.logGameStart(roomId, state.config);
    } catch (error) {
      console.warn(`[Audit] Failed to log game start for room ${roomId}:`, error);
    }

    this.safeLogEvent(roomId, 'GAME_STARTED', {
      playerCount: Object.keys(state.players).length,
      config: state.config,
    });
  }

  syncGameEnd(roomId: string, state: GameState | undefined): void {
    if (!state || state.status !== GAME_STATUS.FINISHED || this.finishedRooms.has(roomId)) {
      return;
    }

    try {
      logger.logGameEnd(roomId, state);
      this.finishedRooms.add(roomId);
    } catch (error) {
      console.warn(`[Audit] Failed to log game end for room ${roomId}:`, error);
      return;
    }

    this.safeLogEvent(roomId, 'GAME_FINISHED', {
      result: state.result,
      roundNumber: state.roundNumber,
      finalStability: state.globalStability,
    });
  }

  clearRoom(roomId: string): void {
    this.finishedRooms.delete(roomId);
  }

  getHistory(): unknown[] {
    return logger.getHistory();
  }

  private safeLogEvent(roomId: string | undefined, eventType: string, payload: Record<string, unknown>): void {
    if (!roomId) {
      return;
    }

    try {
      logger.logEvent(roomId, eventType, payload);
    } catch (error) {
      console.warn(`[Audit] Failed to log event ${eventType} for room ${roomId}:`, error);
    }
  }
}
