import { Game } from './Game';
import { ClientAction, GameState, LobbyRoomSummary , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { config } from '../../../config';
import { remapPlayerState } from '../utils/remapPlayerState';

interface RoomSettings {
  roomId: string;
  roomName: string;
  hostId: string;
  isLocked: boolean;
  password?: string;
  allowSpectators: boolean;
  createdAt: number;
}

/**
 * Manages active game instances and room lifecycle.
 * Singleton pattern — one GameManager per server process.
 */
export class GameManager {
  private static instance: GameManager;
  private games: Map<string, Game> = new Map();
  private roomSettings: Map<string, RoomSettings> = new Map();
  private roomSpectators: Map<string, Set<string>> = new Map();
  private lastActivity: Map<string, number> = new Map();
  private finishedAt: Map<string, number> = new Map(); // roomId → timestamp when finished
  private cleanupInterval: ReturnType<typeof setInterval>;

  private constructor() {
    // Periodically clean up stale/finished rooms
    this.cleanupInterval = setInterval(() => this.cleanupRooms(), config.roomCleanupIntervalMs);
  }

  static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }

  createRoom(
    roomId: string,
    playerId: string,
    name: string,
    options?: { roomName?: string; isLocked?: boolean; password?: string; allowSpectators?: boolean }
  ) {
    if (this.games.has(roomId)) {
      throw new Error('Room already exists');
    }

    const game = new Game(roomId);
    this.games.set(roomId, game);

    this.roomSettings.set(roomId, {
      roomId,
      roomName: options?.roomName?.trim() || `Lobby ${roomId}`,
      hostId: playerId,
      isLocked: !!options?.isLocked || !!options?.password,
      password: options?.password?.trim() || undefined,
      allowSpectators: options?.allowSpectators ?? true,
      createdAt: Date.now(),
    });

    this.roomSpectators.set(roomId, new Set());
    game.addPlayer(playerId, name);
    this.lastActivity.set(roomId, Date.now());
  }

  /**
   * Join an existing room as a player.
   */
  joinRoom(roomId: string, playerId: string, name: string, password?: string) {
    let game = this.games.get(roomId);
    if (!game) {
      game = new Game(roomId);
      this.games.set(roomId, game);
      this.roomSettings.set(roomId, {
        roomId,
        roomName: `Lobby ${roomId}`,
        hostId: playerId,
        isLocked: false,
        allowSpectators: true,
        createdAt: Date.now(),
      });
      this.roomSpectators.set(roomId, new Set());
    }

    if (game.state.status === GAME_STATUS.PLAYING || game.state.status === GAME_STATUS.SETUP) {
      throw new Error('Game already in progress');
    }
    if (game.state.status === GAME_STATUS.FINISHED) {
      throw new Error('This game has already ended');
    }

    if (game.state.players[playerId]) {
      throw new Error('You are already in this lobby');
    }

    if (Object.keys(game.state.players).length >= config.maxPlayersPerRoom) {
      throw new Error('Lobby is full');
    }

    const duplicateName = Object.values(game.state.players).some(
      (p) => p.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
    if (duplicateName) {
      throw new Error('That username is already in use in this lobby');
    }

    const settings = this.roomSettings.get(roomId);
    if (settings?.isLocked) {
      const expected = settings.password || '';
      if (!expected || expected !== (password || '').trim()) {
        throw new Error('Invalid lobby password');
      }
    }

    const spectators = this.roomSpectators.get(roomId);
    spectators?.delete(playerId);

    game.addPlayer(playerId, name);
    if (!game.state.players[playerId]) {
      throw new Error('Unable to join lobby');
    }
    this.lastActivity.set(roomId, Date.now());
  }

  addSpectator(roomId: string, socketId: string) {
    const game = this.games.get(roomId);
    if (!game) throw new Error('Room not found');

    const settings = this.roomSettings.get(roomId);
    if (!settings?.allowSpectators) {
      throw new Error('Spectating is disabled for this lobby');
    }

    if (game.state.players[socketId]) {
      throw new Error('Players already in a lobby cannot spectate this room');
    }

    const spectators = this.roomSpectators.get(roomId) || new Set<string>();
    spectators.add(socketId);
    this.roomSpectators.set(roomId, spectators);

    this.lastActivity.set(roomId, Date.now());
  }

  leaveRoom(roomId: string, socketId: string): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;

    const removedPlayer = (game.state.status === GAME_STATUS.LOBBY || game.state.status === GAME_STATUS.SETUP)
      ? game.removeLobbyPlayer(socketId)
      : game.state.status === GAME_STATUS.PLAYING
        ? game.surrenderPlayer(socketId)
        : game.removeFinishedPlayer(socketId);
    const spectators = this.roomSpectators.get(roomId);
    const removedSpectator = spectators ? spectators.delete(socketId) : false;

    if (removedPlayer) {
      const settings = this.roomSettings.get(roomId);
      if (settings && settings.hostId === socketId && game.state.turnOrder.length > 0) {
        settings.hostId = game.state.turnOrder[0];
        this.roomSettings.set(roomId, settings);
      }
    }

    if (!removedPlayer && !removedSpectator) return false;

    this.lastActivity.set(roomId, Date.now());

    if (game.state.status === GAME_STATUS.FINISHED && !this.finishedAt.has(roomId)) {
      this.finishedAt.set(roomId, Date.now());
    }

    if (Object.keys(game.state.players).length === 0 && (spectators?.size || 0) === 0) {
      this.deleteRoom(roomId);
    }

    return true;
  }

  getRoomSettings(roomId: string): RoomSettings | undefined {
    return this.roomSettings.get(roomId);
  }

  updateRoomSettings(roomId: string, hostId: string, updates: Partial<Pick<RoomSettings, 'roomName' | 'isLocked' | 'password' | 'allowSpectators'>>) {
    const settings = this.roomSettings.get(roomId);
    if (!settings) throw new Error('Room not found');
    if (settings.hostId !== hostId) throw new Error('Only the host can update lobby privacy');

    if (updates.roomName !== undefined) {
      const name = updates.roomName.trim();
      settings.roomName = name || settings.roomName;
    }

    if (updates.allowSpectators !== undefined) {
      settings.allowSpectators = updates.allowSpectators;
      if (!settings.allowSpectators) {
        this.roomSpectators.set(roomId, new Set());
      }
    }

    if (updates.password !== undefined) {
      const next = updates.password.trim();
      settings.password = next || undefined;
      settings.isLocked = !!settings.password || !!updates.isLocked;
    } else if (updates.isLocked !== undefined) {
      settings.isLocked = updates.isLocked;
      if (!updates.isLocked) {
        settings.password = undefined;
      }
    }

    this.roomSettings.set(roomId, settings);
    this.lastActivity.set(roomId, Date.now());
  }

  listRooms(): LobbyRoomSummary[] {
    return Array.from(this.games.entries())
      .map(([roomId, game]) => {
        const settings = this.roomSettings.get(roomId);
        const hostId = settings?.hostId || game.state.turnOrder[0];
        const hostName = hostId ? game.state.players[hostId]?.name || 'Unknown' : 'Unknown';
        const spectatorCount = this.roomSpectators.get(roomId)?.size || 0;
        const playerCount = Object.keys(game.state.players).length;
        const isLocked = !!settings?.isLocked;
        const hasPassword = !!settings?.password;
        const joinable = game.state.status === GAME_STATUS.LOBBY && playerCount < config.maxPlayersPerRoom;

        return {
          roomId,
          roomName: settings?.roomName || `Lobby ${roomId}`,
          hostName,
          status: game.state.status,
          playerCount,
          maxPlayers: config.maxPlayersPerRoom,
          isLocked,
          hasPassword,
          allowSpectators: settings?.allowSpectators ?? true,
          joinable,
          spectatorCount,
          createdAt: settings?.createdAt || Date.now(),
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  isUsernameTaken(roomId: string, name: string, exceptPlayerId?: string): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;
    const normalized = name.trim().toLowerCase();
    return Object.values(game.state.players).some(
      (p) => p.id !== exceptPlayerId && p.name.trim().toLowerCase() === normalized
    );
  }

  isPlayerInRoom(roomId: string, playerId: string): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;
    return !!game.state.players[playerId];
  }

  /**
   * Start the game in a room.
   */
  startGame(roomId: string) {
    const game = this.games.get(roomId);
    if (!game) throw new Error('Room not found');
    game.startGame();
    this.lastActivity.set(roomId, Date.now());
  }

  kickPlayerFromLobby(roomId: string, playerId: string): boolean {
    const game = this.games.get(roomId);
    if (!game) return false;

    const removed = game.removeLobbyPlayer(playerId);
    if (!removed) return false;

    this.lastActivity.set(roomId, Date.now());

    if (Object.keys(game.state.players).length === 0) {
      this.deleteRoom(roomId);
    } else {
      const settings = this.roomSettings.get(roomId);
      if (settings && settings.hostId === playerId) {
        settings.hostId = game.state.turnOrder[0];
        this.roomSettings.set(roomId, settings);
      }
    }

    return true;
  }

  /**
   * Forward a game action to the engine.
   */
  handleAction(roomId: string, playerId: string, action: ClientAction) {
    const game = this.games.get(roomId);
    if (!game) throw new Error('Room not found');
    game.handleAction(playerId, action);
    this.lastActivity.set(roomId, Date.now());

    // Track when games finish so we can clean them up later
    if (game.state.status === GAME_STATUS.FINISHED && !this.finishedAt.has(roomId)) {
      this.finishedAt.set(roomId, Date.now());
    }
  }

  /**
   * Add a chat message to a game room.
   */
  addChatMessage(roomId: string, playerId: string, text: string) {
    const game = this.games.get(roomId);
    if (!game) return;
    game.addChatMessage(playerId, text);
    this.lastActivity.set(roomId, Date.now());
  }

  /**
   * Get the current game state for a room.
   */
  getGameState(roomId: string): GameState | undefined {
    return this.games.get(roomId)?.state;
  }

  /**
   * Remap a player's ID in the game state (used during reconnection).
   * Updates the player key in all state structures that reference the old ID.
   */
  remapPlayer(roomId: string, oldId: string, newId: string) {
    const game = this.games.get(roomId);
    if (!game) return;

    const state = game.state;
    if (!state.players[oldId]) return;

    remapPlayerState(state, oldId, newId);

    const settings = this.roomSettings.get(roomId);
    if (settings && settings.hostId === oldId) {
      settings.hostId = newId;
      this.roomSettings.set(roomId, settings);
    }

    const spectators = this.roomSpectators.get(roomId);
    if (spectators?.has(oldId)) {
      spectators.delete(oldId);
      spectators.add(newId);
      this.roomSpectators.set(roomId, spectators);
    }

    this.lastActivity.set(roomId, Date.now());
  }

  /**
   * Clean up stale rooms that have been finished for a while.
   * Prevents unbounded memory growth from abandoned/completed games.
   */
  private cleanupRooms() {
    const now = Date.now();
    for (const [roomId, game] of this.games) {
      const finishedTime = this.finishedAt.get(roomId);
      const lastActivity = this.lastActivity.get(roomId) ?? now;
      const isFinishedAndStale = finishedTime !== undefined && now - finishedTime > config.roomStaleAfterMs;
      const isInactiveAndStale = game.state.status !== GAME_STATUS.FINISHED && now - lastActivity > config.roomStaleAfterMs;

      if (isFinishedAndStale || isInactiveAndStale) {
        this.deleteRoom(roomId);
        console.log(`[GameManager] Cleaned up stale room: ${roomId}`);
      }
    }
  }

  private deleteRoom(roomId: string): void {
    this.games.delete(roomId);
    this.roomSettings.delete(roomId);
    this.roomSpectators.delete(roomId);
    this.finishedAt.delete(roomId);
    this.lastActivity.delete(roomId);
  }

  /**
   * Get count of active rooms (for health checks / monitoring).
   */
  getRoomCount(): number {
    return this.games.size;
  }
}
