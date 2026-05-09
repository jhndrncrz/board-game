export const APP_MESSAGES = {
  ERRORS: {
    USERNAME_REQUIRED: { title: 'Username Required', message: 'Set your username in Settings before proceeding.' },
    ROOM_CODE_REQUIRED: { title: 'Room Code Required', message: 'Enter a room code to continue.' },
    INVALID_ROOM_CODE: { title: 'Invalid Room Code' },
    INVALID_ROOM_NAME: { title: 'Invalid Room Name' },
    INVALID_PASSWORD: { title: 'Invalid Password' },
    INVALID_MESSAGE: { title: 'Invalid Message' },
    SERVER_REJECTED: { title: 'Server Issue' },
    SERVER_UNREACHABLE: { title: 'Server Unreachable', message: 'Unable to connect to game server. Is the server running on port 3001?' }
  },
  INFO: {
    JOINING_ROOM: { title: 'Joining Lobby' },
    CONNECTING: { title: 'Connecting...', message: 'Attempting to join lobby' },
    CREATING_LOBBY: { title: 'Creating Lobby...', message: 'Publishing your lobby to the global list' },
    ACTION_BLOCKED: { title: 'Action Blocked' },
    REMOVED: { title: 'Removed From Lobby', message: 'The host removed you from the lobby' }
  }
} as const;
