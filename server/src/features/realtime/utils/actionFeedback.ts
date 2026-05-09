import { Socket } from 'socket.io';
import { ActionBlockedPayload, ServerIssuePayload } from '@board-game/shared';

export function emitActionBlocked(socket: Socket, message: string): void {
  const payload: ActionBlockedPayload = {
    type: 'ACTION_BLOCKED',
    message,
  };
  socket.emit('action_blocked', payload);
}

export function emitServerIssue(socket: Socket, message: string): void {
  const payload: ServerIssuePayload = {
    type: 'SERVER_ISSUE',
    message,
  };
  socket.emit('error', payload);
}
