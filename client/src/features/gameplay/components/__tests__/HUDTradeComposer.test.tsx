import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { HUDTradeComposer } from '../HUDTradeComposer';
import { Player } from '@board-game/shared';

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <MantineProvider>
      {ui}
    </MantineProvider>
  );
};

describe('HUDTradeComposer', () => {
  const mockOnClose = vi.fn();
  const mockOnSubmit = vi.fn();
  
  const defaultPlayers: Record<string, Player> = {
    'p1': {
      id: 'p1',
      name: 'Player 1',
      color: '#ff0000',
      resources: { natural: 10, population: 10, technology: 10 },
      isCollapsed: false,
      score: 0,
      activePolicies: [],
      hasPlayedMainActionThisTurn: false,
      countryId: 'meridian_commonwealth'
    } as any as Player,
    'p2': {
      id: 'p2',
      name: 'Player 2',
      color: '#00ff00',
      resources: { natural: 5, population: 5, technology: 5 },
      isCollapsed: false,
      score: 0,
      activePolicies: [],
      hasPlayedMainActionThisTurn: false,
      countryId: 'solari_concordat'
    } as any as Player,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when not opened', () => {
    renderWithProvider(
      <HUDTradeComposer
        opened={false}
        players={defaultPlayers}
        socketId="p1"
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );
    expect(screen.queryByText('Compose Trade')).toBeNull();
  });
});
