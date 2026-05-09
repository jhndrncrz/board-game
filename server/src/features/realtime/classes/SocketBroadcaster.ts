import { Server } from 'socket.io';
import { GameManager } from '../../gameplay/classes/GameManager';
import { getPlayerView } from '../../gameplay/utils/StateFilter';
import { ClientToServerEvents, ServerToClientEvents } from '@board-game/shared';
import { SocketState } from './SocketState';
import { GLOBAL_LOBBY_ROOM } from '../constants/index';

export class SocketBroadcaster {
  constructor(
    private readonly io: Server<ClientToServerEvents, ServerToClientEvents>,
    private readonly gameManager: GameManager,
    private readonly socketState: SocketState,
  ) {}

  emitLobbyDirectory(): void {
    this.io.emit('lobby_directory', {
      type: 'LOBBY_DIRECTORY_UPDATE',
      rooms: this.gameManager.listRooms(),
    });
  }

  emitGlobalChat(): void {
    this.io.to(GLOBAL_LOBBY_ROOM).emit('global_chat', {
      type: 'GLOBAL_CHAT_UPDATE',
      messages: this.socketState.getGlobalChatMessages(),
    });
  }

  broadcastFilteredState(roomId: string): void {
    const state = this.gameManager.getGameState(roomId);
    if (!state) {
      return;
    }

    const room = this.io.sockets.adapter.rooms.get(roomId);
    if (!room) {
      return;
    }

    for (const socketId of room) {
      const playerView = getPlayerView(state, socketId);
      this.io.to(socketId).emit('state_update', { type: 'GAME_STATE_UPDATE', state: playerView });
    }
  }
}
