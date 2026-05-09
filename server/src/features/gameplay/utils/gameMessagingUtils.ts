import { GameState, GameAnnouncement } from '@board-game/shared';

let chatCounter = 0;
let announcementCounter = 0;

export function addAnnouncement(
  state: GameState,
  kind: GameAnnouncement['kind'],
  message: string,
  context: Partial<Pick<GameAnnouncement, 'actorId' | 'targetId' | 'cardId'>> = {},
): void {
  const announcement: GameAnnouncement = {
    id: `ann_${++announcementCounter}_${Date.now()}`,
    kind,
    message: message.trim(),
    timestamp: Date.now(),
    ...context,
  };

  state.announcements.push(announcement);
  if (state.announcements.length > 50) {
    state.announcements.shift();
  }

  addChatMessage(state, 'SYSTEM', announcement.message);
}

export function addChatMessage(state: GameState, playerId: string, text: string): void {
  if (!text.trim()) return;
  const isSystem = playerId === 'SYSTEM';
  const player = isSystem ? null : state.players[playerId];
  if (!isSystem && !player) return;

  state.chatMessages.push({
    id: `msg_${++chatCounter}_${Date.now()}`,
    playerId,
    playerName: isSystem ? 'System' : player!.name,
    text: text.trim(),
    timestamp: Date.now(),
  });

  if (state.chatMessages.length > 50) {
    state.chatMessages.shift();
  }
}
