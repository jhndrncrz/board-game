/**
 * Centralized server configuration from environment variables.
 * Defaults are suitable for local development.
 */
export const config = {
  /** Port the HTTP/WS server listens on */
  port: parseInt(process.env.PORT || '3001', 10),

  /** Allowed CORS origin(s). Use comma-separated list for multiple. */
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

  /** Path to the SQLite database file */
  dbPath: process.env.DB_PATH || './game_logs.db',

  /** Maximum players allowed per room */
  maxPlayersPerRoom: parseInt(process.env.MAX_PLAYERS_PER_ROOM || '6', 10),

  /** Session timeout for disconnected players (ms) */
  sessionTimeoutMs: parseInt(process.env.SESSION_TIMEOUT_MS || '300000', 10), // 5 minutes

  /** Rate limit: max actions per second per socket */
  rateLimitPerSecond: parseInt(process.env.RATE_LIMIT_PER_SECOND || '30', 10),

  /** Max chat message length */
  maxChatLength: parseInt(process.env.MAX_CHAT_LENGTH || '500', 10),

  /** Max player name length */
  maxNameLength: parseInt(process.env.MAX_NAME_LENGTH || '20', 10),

  /** Max room ID length */
  maxRoomIdLength: parseInt(process.env.MAX_ROOM_ID_LENGTH || '50', 10),

  /** Room cleanup interval (ms) — how often to check for stale rooms */
  roomCleanupIntervalMs: parseInt(process.env.ROOM_CLEANUP_INTERVAL_MS || '60000', 10),

  /** Room staleness threshold (ms) — finished rooms older than this are deleted */
  roomStaleAfterMs: parseInt(process.env.ROOM_STALE_AFTER_MS || '3600000', 10), // 1 hour
};
