import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { HUD } from './HUD';
import { useGameStore } from '../../../store';

vi.mock('../../../store', () => ({
  useGameStore: vi.fn(),
}));

vi.mock('../../../utils', () => ({
  soundManager: { play: vi.fn() },
}));

vi.mock('../../chat', () => ({
  Chat: () => <div>Chat</div>,
}));

vi.mock('../../../shared/ui', () => ({
  WorldEventOverlay: () => null,
}));

vi.mock('./HUDProgressSection', () => ({
  HUDProgressSection: () => null,
}));

vi.mock('./HUDMilestonesDrawer', () => ({
  HUDMilestonesDrawer: () => null,
}));

vi.mock('./NotificationSystem', () => ({
  NotificationSystem: () => null,
}));

vi.mock('./HUDOpponentList', () => ({
  HUDOpponentList: () => null,
}));

vi.mock('./HUDAnnouncementBanner', () => ({
  HUDAnnouncementBanner: () => null,
}));

vi.mock('./HUDAnnouncementLogDrawer', () => ({
  HUDAnnouncementLogDrawer: () => null,
}));

vi.mock('./HUDPlayerPanel', () => ({
  HUDPlayerPanel: () => null,
}));

vi.mock('./HUDTradeComposer', () => ({
  HUDTradeComposer: () => null,
}));

vi.mock('./HUDActionPanel', () => ({
  HUDActionPanel: ({ canOfferTrade, canAdvanceCollapsedTurn }: { canOfferTrade: boolean; canAdvanceCollapsedTurn: boolean }) => (
    <div>
      <div>canOfferTrade:{String(canOfferTrade)}</div>
      <div>canAdvanceCollapsedTurn:{String(canAdvanceCollapsedTurn)}</div>
    </div>
  ),
}));

const renderWithProvider = (ui: React.ReactElement) => {
  return render(<MantineProvider>{ui}</MantineProvider>);
};

const createBaseState = () => ({
  roomId: 'room-1',
  status: GAME_STATUS.PLAYING,
  roundNumber: 2, phase: TURN_PHASE.MAIN_ACTION,
  players: {
    p1: {
      id: 'p1',
      name: 'Player One',
      color: '#11aaee',
      isCollapsed: false,
      hasPlayedMainActionThisTurn: false,
      resources: { natural: 3, population: 2, technology: 1 },
      activePolicies: [{ id: 'p_common_market' }],
      countryId: 'meridian_commonwealth',
      advancementPoints: 4,
    },
    p2: {
      id: 'p2',
      name: 'Player Two',
      color: '#ff9966',
      isCollapsed: false,
      hasPlayedMainActionThisTurn: false,
      resources: { natural: 2, population: 2, technology: 2 },
      advancementPoints: 3,
      countryId: 'country_2',
    },
  },
  turnOrder: ['p1', 'p2'],
  currentTurnIndex: 0,
  quickWindowOrder: ['p1', 'p2'],
  quickWindowActiveIndex: null,
  setupOrder: ['p1', 'p2'],
  setupActiveIndex: null,
  board: {
    '0,0': { id: '0,0', ownerId: 'p1', isHome: true, resourcePrefix: 'Population' },
    '0,1': { id: '0,1', ownerId: 'p1', isHome: false, resourcePrefix: 'Technology' },
  },
  config: {
    victoryThresholdBase: 22,
    victoryThresholdPerPlayer: 6,
    sdgMilestonesRequired: 3,
  },
  milestones: {},
  announcements: [],
  pendingRequests: [],
  currentWorldEvent: null,
  globalStability: 5,
  hasPassedQuickWindow: {},
});

describe('HUD gameplay gating', () => {
  const dispatchAction = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enables trade offer when it is my main action turn and action not spent', () => {
    (useGameStore as any).mockReturnValue({
      socketId: 'p1',
      dispatchAction,
      gameState: createBaseState(),
    });

    renderWithProvider(<HUD />);

    expect(screen.getByText('canOfferTrade:true')).toBeInTheDocument();
  });

  it('disables trade offer after my main action is already used', () => {
    const state = createBaseState();
    state.players.p1.hasPlayedMainActionThisTurn = true;

    (useGameStore as any).mockReturnValue({
      socketId: 'p1',
      dispatchAction,
      gameState: state,
    });

    renderWithProvider(<HUD />);

    expect(screen.getByText('canOfferTrade:false')).toBeInTheDocument();
  });

  it('allows advancing a collapsed active player turn when I am not the active player', () => {
    const state = createBaseState();
    state.turnOrder = ['p2', 'p1'];
    state.currentTurnIndex = 0;
    state.players.p2.isCollapsed = true;

    (useGameStore as any).mockReturnValue({
      socketId: 'p1',
      dispatchAction,
      gameState: state,
    });

    renderWithProvider(<HUD />);

    expect(screen.getByText('canAdvanceCollapsedTurn:true')).toBeInTheDocument();
  });
});
