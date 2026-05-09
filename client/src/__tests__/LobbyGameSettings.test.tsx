import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { LobbyGameSettings } from '../features/lobby/components/LobbyGameSettings';
import { GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

const mockDispatchAction = vi.fn();
const mockHandleUpdateProfile = vi.fn();
const mockHandleToggleReady = vi.fn();

const baseGameState = {
  roomId: 'room-1',
  status: GAME_STATUS.LOBBY,
  players: {
    host: { id: 'host', name: 'Host', color: '#FF0000', isReady: false },
  },
  turnOrder: ['host'],
  config: {
    boardRadius: 3,
    startingStability: 5,
    victoryThresholdBase: 22,
    victoryThresholdPerPlayer: 6,
    maxActivePolicies: 3,
    apCapOwnTurn: 4,
    apCapOpponentTurn: 1,
    sdgMilestonesRequired: 3,
    deckMode: 'Standard',
  },
} as unknown as GameState;

const renderSettings = () => {
  return render(
    <MantineProvider>
      <LobbyGameSettings
        gameState={baseGameState}
        isHost
        socketId="host"
        dispatchAction={mockDispatchAction}
        handleUpdateProfile={mockHandleUpdateProfile}
        handleToggleReady={mockHandleToggleReady}
      />
    </MantineProvider>
  );
};

describe('LobbyGameSettings', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('debounces rapid numeric config updates into a single dispatch', () => {
    renderSettings();

    const victoryInput = screen.getByLabelText(/Victory Base AP/i);
    fireEvent.change(victoryInput, { target: { value: '12' } });
    fireEvent.change(victoryInput, { target: { value: '13' } });
    fireEvent.change(victoryInput, { target: { value: '14' } });

    expect(mockDispatchAction).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(mockDispatchAction).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(mockDispatchAction).toHaveBeenCalledTimes(1);
    expect(mockDispatchAction).toHaveBeenCalledWith({
      type: 'UPDATE_CONFIG',
      config: { victoryThresholdBase: 14 },
    });
  });

  it('prevents invalid numeric values from dispatching config updates', () => {
    renderSettings();

    const milestonesInput = screen.getByLabelText(/Goal Milestones/i);
    fireEvent.change(milestonesInput, { target: { value: '99' } });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(mockDispatchAction).not.toHaveBeenCalled();
    expect(screen.getByText(/Goal Milestones cannot exceed 6/i)).toBeInTheDocument();
  });

  it('shows the deck preview with the selected standard profile', () => {
    renderSettings();

    expect(screen.getByText(/Deck Builder Preview/i)).toBeInTheDocument();
    expect(screen.getByText(/The recommended default mix for first playtests and public demos/i)).toBeInTheDocument();

    const standardProfile = screen.getByTestId('deck-mode-profile-Standard');
    expect(within(standardProfile).getByText(/72 cards/i)).toBeInTheDocument();
    expect(within(standardProfile).getByTestId('deck-mode-selected-badge')).toBeInTheDocument();
  });

  it('does not block partial color edits until the field is blurred', () => {
    renderSettings();

    const colorInput = screen.getByLabelText(/Your Color/i);
    fireEvent.change(colorInput, { target: { value: '#12' } });

    expect(screen.queryByText(/Invalid color format/i)).toBeNull();

    fireEvent.blur(colorInput);

    expect(screen.getByText(/Invalid color format/i)).toBeInTheDocument();
    expect(mockHandleUpdateProfile).not.toHaveBeenCalled();
  });
});