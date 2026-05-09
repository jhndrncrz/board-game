export const APP_ROUTES = {
  HOME: '/',
  LOBBY: '/lobby',
  LOBBY_CREATE: '/lobby/create',
  LOBBY_ROOM: (roomId: string) => `/lobby/${roomId}`,
  LOBBY_BETA_BROWSE: '/lobby/:roomId',
  GAME: '/game',
  RESULTS: '/results',
  ERROR: '/error',
  WILDCARD: '*',
} as const;
