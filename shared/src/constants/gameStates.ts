export const GAME_STATUS = {
  LOBBY: 'Lobby',
  SETUP: 'Setup',
  PLAYING: 'Playing',
  FINISHED: 'Finished',
} as const;

export type GameStatus = typeof GAME_STATUS[keyof typeof GAME_STATUS];

export const TURN_PHASE = {
  MAIN_ACTION: 'MainAction',
  QUICK_WINDOW: 'QuickWindow',
  UPKEEP: 'Upkeep',
  REFUEL: 'Refuel',
} as const;

export type TurnPhase = typeof TURN_PHASE[keyof typeof TURN_PHASE];
