import { vi } from 'vitest';

// Mock better-sqlite3 to avoid native binding issues in tests
vi.mock('better-sqlite3', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      prepare: vi.fn().mockReturnValue({
        run: vi.fn(),
        all: vi.fn(),
        get: vi.fn(),
      }),
      exec: vi.fn(),
    })),
  };
});

// Mock the logger to avoid DB calls
vi.mock('./features/persistence/Database', () => ({
  logger: {
    logGameStart: vi.fn(),
    logGameEnd: vi.fn(),
    logEvent: vi.fn(),
  },
}));
