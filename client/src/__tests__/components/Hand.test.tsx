import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Hand } from '../../features/gameplay';
import { useGameStore } from '../../store/useGameStore';

vi.mock('../../store/useGameStore', () => ({
  useGameStore: vi.fn(),
}));

vi.mock('../../utils/SoundManager', () => ({
  soundManager: {
    play: vi.fn(),
  },
}));

vi.mock('../../shared/ui', () => ({
  GameCard: ({ card, onDiscard }: any) => (
    <button type="button" aria-label="Discard card" onClick={onDiscard}>
      {card.name}
    </button>
  ),
  InGameContextMenu: () => null,
  ResourceBadge: () => null,
  renderResourceText: (value: string) => value,
}));

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <MantineProvider>
      {ui}
    </MantineProvider>
  );
};

describe('Hand Component', () => {
  const mockDispatch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useGameStore as any).mockReturnValue({
      socketId: 'p1',
      dispatchAction: mockDispatch,
      gameState: {
        status: GAME_STATUS.PLAYING,
        phase: TURN_PHASE.MAIN_ACTION,
        turnOrder: ['p1', 'p2'],
        currentTurnIndex: 0,
        players: {
          p1: {
            id: 'p1',
            name: 'Player 1',
            isCollapsed: false,
            hasPlayedMainActionThisTurn: false,
            resources: { natural: 3, population: 3, technology: 3 },
            hand: [
              {
                id: 'discard_me_0',
                name: 'Discard Me',
                type: 'Action',
                alignment: 'Cooperative',
                persistence: 'Single-use',
                description: 'Discard test card',
              },
            ],
          },
        },
      },
    });
  });

  it('opens a confirmation modal before discarding a card', async () => {
    renderWithProvider(<Hand />);

    fireEvent.click(screen.getByLabelText(/Discard card/i));

    expect(await screen.findByText(/Discard Me and redraw/i)).toBeInTheDocument();
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('dispatches DISCARD_CARD only after confirming', async () => {
    renderWithProvider(<Hand />);

    fireEvent.click(screen.getByLabelText(/Discard card/i));
    fireEvent.click(await screen.findByText(/^Discard Card$/i));

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'DISCARD_CARD',
      cardId: 'discard_me_0',
    });
  });
});
