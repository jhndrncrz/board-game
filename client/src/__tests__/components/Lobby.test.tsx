import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Lobby } from '../../features/lobby';
import { useGameStore } from '../../store/useGameStore';
import { MantineProvider } from '@mantine/core';
import { profileManager } from '../../utils/ProfileManager';

// Mock the store
vi.mock('../../store/useGameStore', () => ({
  useGameStore: vi.fn(),
}));

// Mock sound manager
vi.mock('../../utils/SoundManager', () => ({
  soundManager: {
    play: vi.fn(),
  },
}));

vi.mock('../../utils/ProfileManager', () => ({
  profileManager: {
    getName: vi.fn(() => 'TestPlayer'),
  },
}));

const mockDispatch = vi.fn();
const mockSetPlayerDetails = vi.fn();

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <MantineProvider>
      {ui}
    </MantineProvider>
  );
};

describe('Lobby Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useGameStore as any).mockReturnValue({
      socketId: 'user-1',
      gameState: null,
      dispatchAction: mockDispatch,
      setPlayerDetails: mockSetPlayerDetails,
    });
  });

  it('renders Join Room form initially', () => {
    renderWithProvider(<Lobby />);
    expect(screen.getByText(/Username: TestPlayer/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Enter room code/i)).toBeInTheDocument();
  });

  it('dispatches JOIN_ROOM action on join button click', () => {
    renderWithProvider(<Lobby />);

    fireEvent.change(screen.getByLabelText(/Room Code/i), { target: { value: 'Room123' } });

    const joinButton = screen.getByText(/^Join Room$/i);
    fireEvent.click(joinButton);

    expect(mockSetPlayerDetails).toHaveBeenCalledWith('TestPlayer', 'Room123');
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'JOIN_ROOM',
      roomId: 'Room123',
      playerName: 'TestPlayer',
    });
  });

  it('does not dispatch join when settings username is empty', () => {
    (profileManager.getName as any).mockReturnValue('');
    renderWithProvider(<Lobby />);

    fireEvent.change(screen.getByLabelText(/Room Code/i), { target: { value: 'Room123' } });
    fireEvent.click(screen.getByText(/^Join Room$/i));

    expect(mockDispatch).not.toHaveBeenCalled();
    expect(mockSetPlayerDetails).not.toHaveBeenCalled();
  });

  it('renders player list and settings when in a room', () => {
     (useGameStore as any).mockReturnValue({
      socketId: 'user-1',
      gameState: {
        roomId: 'Room123',
        status: GAME_STATUS.LOBBY,
        players: {
          'user-1': { id: 'user-1', name: 'Host', isReady: false, color: '#ff0000' }
        },
        turnOrder: ['user-1'],
        config: { startingStability: 5 },
        chatMessages: [],
        milestones: {},
      },
      dispatchAction: mockDispatch,
      setPlayerDetails: mockSetPlayerDetails,
    });

    renderWithProvider(<Lobby />);
    expect(screen.getByRole('heading', { name: /^Lobby$/i })).toBeInTheDocument();
    expect(screen.getByText('Room123')).toBeInTheDocument();
    expect(screen.getAllByText(/Host/i).length).toBeGreaterThan(0);
  });

  it('allows the host to start the game when conditions are met', () => {
    (useGameStore as any).mockReturnValue({
      socketId: 'user-1',
      gameState: {
        roomId: 'Room123',
        status: GAME_STATUS.LOBBY,
        players: {
          'user-1': { id: 'user-1', name: 'Host', isReady: true, color: '#ff0000' },
          'user-2': { id: 'user-2', name: 'Guest', isReady: true, color: '#00ff00' }
        },
        turnOrder: ['user-1', 'user-2'],
        config: { startingStability: 5 },
        chatMessages: [],
        milestones: {},
      },
      dispatchAction: mockDispatch,
      setPlayerDetails: mockSetPlayerDetails,
    });

    renderWithProvider(<Lobby />);
    const startButton = screen.getByRole('button', { name: /Launch Game/i });
    expect(startButton).not.toBeDisabled();
    
    fireEvent.click(startButton);
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'START_GAME' });
  });

  it('dispatches KICK_PLAYER when host confirms kick', async () => {
    (useGameStore as any).mockReturnValue({
      socketId: 'user-1',
      gameState: {
        roomId: 'Room123',
        status: GAME_STATUS.LOBBY,
        players: {
          'user-1': { id: 'user-1', name: 'Host', isReady: true, color: '#ff0000' },
          'user-2': { id: 'user-2', name: 'Guest', isReady: false, color: '#00ff00' }
        },
        turnOrder: ['user-1', 'user-2'],
        config: { startingStability: 5 },
        chatMessages: [],
        milestones: {},
      },
      dispatchAction: mockDispatch,
      setPlayerDetails: mockSetPlayerDetails,
    });

    renderWithProvider(<Lobby />);
    fireEvent.click(screen.getByRole('button', { name: /Kick Guest/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Remove Player/i }));

    expect(mockDispatch).toHaveBeenCalledWith({ type: 'KICK_PLAYER', targetPlayerId: 'user-2' });
  });

  it('shows a non-blocking server offline banner when connection fails', () => {
    (useGameStore as any).mockReturnValue({
      socketId: 'user-1',
      connectionStatus: 'error',
      gameState: null,
      dispatchAction: mockDispatch,
      setPlayerDetails: mockSetPlayerDetails,
    });

    renderWithProvider(<Lobby />);
    expect(screen.getByText(/Cannot reach the game server/i)).toBeInTheDocument();
  });
});
