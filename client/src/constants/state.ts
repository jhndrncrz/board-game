export const LOBBY_MODE = {
  BROWSE: 'browse',
  CREATE: 'create',
} as const;

export type LobbyMode = typeof LOBBY_MODE[keyof typeof LOBBY_MODE];
