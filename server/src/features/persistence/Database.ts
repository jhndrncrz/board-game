import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import type { Player } from '@board-game/shared';
import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = process.env.VITEST ? ':memory:' : path.join(process.cwd(), 'game_logs.db');
const db = new Database(DB_PATH);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS game_sessions (
    room_id TEXT PRIMARY KEY,
    start_time INTEGER,
    end_time INTEGER,
    status TEXT,
    stability INTEGER,
    round_number INTEGER,
    winner_team TEXT,
    config JSON
  );

  CREATE TABLE IF NOT EXISTS player_results (
    room_id TEXT,
    player_id TEXT,
    player_name TEXT,
    advancement_points INTEGER,
    resources JSON,
    is_collapsed INTEGER,
    PRIMARY KEY (room_id, player_id),
    FOREIGN KEY (room_id) REFERENCES game_sessions(room_id)
  );

  CREATE TABLE IF NOT EXISTS game_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id TEXT,
    timestamp INTEGER,
    event_type TEXT,
    payload JSON,
    FOREIGN KEY (room_id) REFERENCES game_sessions(room_id)
  );
`);

export const logger = {
  logGameStart: (roomId: string, config: any) => {
    const stmt = db.prepare(`
      INSERT INTO game_sessions (room_id, start_time, status, config)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(room_id) DO UPDATE SET
        start_time = excluded.start_time,
        status = excluded.status,
        config = excluded.config
    `);
    stmt.run(roomId, Date.now(), 'Playing', JSON.stringify(config));
  },

  logGameEnd: (roomId: string, state: any) => {
    const stmtSession = db.prepare(`
      UPDATE game_sessions
      SET end_time = ?, status = ?, stability = ?, round_number = ?
      WHERE room_id = ?
    `);
    stmtSession.run(Date.now(), 'Finished', state.globalStability, state.roundNumber, roomId);

    const stmtPlayer = db.prepare(`
      INSERT INTO player_results (room_id, player_id, player_name, advancement_points, resources, is_collapsed)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(room_id, player_id) DO UPDATE SET
        advancement_points = excluded.advancement_points,
        resources = excluded.resources,
        is_collapsed = excluded.is_collapsed
    `);

    for (const p of Object.values(state.players) as Player[]) {
      stmtPlayer.run(
        roomId,
        p.id,
        p.name,
        p.advancementPoints,
        JSON.stringify(p.resources),
        p.isCollapsed ? 1 : 0
      );
    }
  },

  logEvent: (roomId: string, type: string, payload: any) => {
    const stmt = db.prepare(`
      INSERT INTO game_events (room_id, timestamp, event_type, payload)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(roomId, Date.now(), type, JSON.stringify(payload));
  },

  getHistory: () => {
    const sessions = db.prepare(`
      SELECT room_id, start_time, end_time, status, stability, round_number, config
      FROM game_sessions
      WHERE status = GAME_STATUS.FINISHED
      ORDER BY start_time DESC
      LIMIT 20
    `).all();

    const results = sessions.map((s: any) => {
      const players = db.prepare(`
        SELECT player_id, player_name, advancement_points, is_collapsed
        FROM player_results
        WHERE room_id = ?
      `).all(s.room_id);
      
      return {
        ...s,
        config: JSON.parse(s.config),
        players
      };
    });

    return results;
  }
};
