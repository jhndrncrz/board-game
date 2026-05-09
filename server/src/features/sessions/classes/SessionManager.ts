import crypto from 'crypto';
import { config } from '../../../config';

export interface Session {
  token: string;
  /** The original player ID used in game state (initially = socket ID) */
  playerId: string;
  roomId: string;
  /** The current socket ID (changes on reconnect) */
  currentSocketId: string;
  disconnectedAt?: number;
  isConnected: boolean;
}

/**
 * Manages player sessions for reconnection support.
 * Maps session tokens to player/room info so disconnected players
 * can rejoin with a new socket and resume their game seat.
 */
export class SessionManager {
  private sessions = new Map<string, Session>();
  private socketToToken = new Map<string, string>();
  private cleanupInterval: ReturnType<typeof setInterval>;

  constructor(private sessionTimeoutMs = config.sessionTimeoutMs) {
    this.cleanupInterval = setInterval(() => this.cleanup(), 60_000);
  }

  /**
   * Creates a new session for a freshly-connected player.
   * Returns the session token the client should store.
   */
  createSession(socketId: string, roomId: string): string {
    // If this socket already has a session, clean it up first
    const existingToken = this.socketToToken.get(socketId);
    if (existingToken) {
      this.sessions.delete(existingToken);
    }

    const token = crypto.randomUUID();
    const session: Session = {
      token,
      playerId: socketId,
      roomId,
      currentSocketId: socketId,
      isConnected: true,
    };
    this.sessions.set(token, session);
    this.socketToToken.set(socketId, token);
    return token;
  }

  /**
   * Reconnects a player using their stored token.
   * Returns the session if valid, undefined if expired/invalid.
   */
  reconnect(token: string, newSocketId: string): Session | undefined {
    const session = this.sessions.get(token);
    if (!session) return undefined;

    if (session.disconnectedAt && Date.now() - session.disconnectedAt > this.sessionTimeoutMs) {
      this.socketToToken.delete(session.currentSocketId);
      this.sessions.delete(token);
      return undefined;
    }

    // Remove old socket mapping
    this.socketToToken.delete(session.currentSocketId);

    session.currentSocketId = newSocketId;
    session.disconnectedAt = undefined;
    session.isConnected = true;

    this.socketToToken.set(newSocketId, token);
    return session;
  }

  /**
   * Marks a socket as disconnected. Returns the session if one existed.
   */
  markDisconnected(socketId: string): Session | undefined {
    const token = this.socketToToken.get(socketId);
    if (!token) return undefined;

    const session = this.sessions.get(token);
    if (session) {
      session.disconnectedAt = Date.now();
      session.isConnected = false;
    }
    return session;
  }

  /**
   * Look up a session by the current socket ID.
   */
  getSessionBySocket(socketId: string): Session | undefined {
    const token = this.socketToToken.get(socketId);
    return token ? this.sessions.get(token) : undefined;
  }

  /**
   * Remove a session entirely (e.g. when a game finishes).
   */
  removeSession(token: string): void {
    const session = this.sessions.get(token);
    if (session) {
      this.socketToToken.delete(session.currentSocketId);
      this.sessions.delete(token);
    }
  }

  removeSessionBySocket(socketId: string): void {
    const token = this.socketToToken.get(socketId);
    if (!token) return;
    this.removeSession(token);
  }

  /**
   * Purge sessions that have been disconnected longer than the timeout.
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [token, session] of this.sessions) {
      if (session.disconnectedAt && now - session.disconnectedAt > this.sessionTimeoutMs) {
        this.socketToToken.delete(session.currentSocketId);
        this.sessions.delete(token);
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval);
  }
}
