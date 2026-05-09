import { ChatMessage } from '@board-game/shared';
import { Socket } from 'socket.io';
import { GLOBAL_LOBBY_ROOM, MAX_GLOBAL_CHAT_MESSAGES } from '../constants/index';

export class SocketState {
  private readonly socketDisplayNames = new Map<string, string>();
  private readonly activeRoomBySocket = new Map<string, string>();
  private readonly globalChatMessages: ChatMessage[] = [];

  getSocketRoomId(socket: Socket): string | undefined {
    const joinedRoom = Array.from(socket.rooms).find((roomId) => roomId !== socket.id && roomId !== GLOBAL_LOBBY_ROOM);
    if (!joinedRoom) {
      this.activeRoomBySocket.delete(socket.id);
      return undefined;
    }

    this.activeRoomBySocket.set(socket.id, joinedRoom);
    return joinedRoom;
  }

  setSocketRoom(socketId: string, roomId: string): void {
    this.activeRoomBySocket.set(socketId, roomId);
  }

  clearSocketRoom(socketId: string): void {
    this.activeRoomBySocket.delete(socketId);
  }

  setDisplayName(socketId: string, name: string): void {
    this.socketDisplayNames.set(socketId, name);
  }

  getDisplayName(socketId: string): string {
    return this.socketDisplayNames.get(socketId) || 'Guest';
  }

  remapDisplayName(oldSocketId: string, newSocketId: string): void {
    const oldName = this.socketDisplayNames.get(oldSocketId);
    if (!oldName) {
      return;
    }

    this.socketDisplayNames.delete(oldSocketId);
    this.socketDisplayNames.set(newSocketId, oldName);
  }

  removeSocket(socketId: string): void {
    this.socketDisplayNames.delete(socketId);
    this.activeRoomBySocket.delete(socketId);
  }

  addGlobalChatMessage(playerId: string, playerName: string, text: string): void {
    this.globalChatMessages.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      playerId,
      playerName,
      text,
      timestamp: Date.now(),
    });

    if (this.globalChatMessages.length > MAX_GLOBAL_CHAT_MESSAGES) {
      this.globalChatMessages.shift();
    }
  }

  getGlobalChatMessages(): ChatMessage[] {
    return this.globalChatMessages;
  }
}
