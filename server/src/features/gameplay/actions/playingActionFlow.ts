import { ClientAction, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

interface PlayingActionMeta {
  currentPlayerId: string;
  currentPlayerCollapsed: boolean;
  canAdvanceForCollapsedQuickResponder: boolean;
}

interface PlayingActionDeps {
  playCard: (playerId: string, action: Extract<ClientAction, { type: 'PLAY_CARD' }>) => void;
  discardCard: (playerId: string, cardId: string) => void;
  annexTile: (playerId: string, tileId: string) => void;
  contestTile: (playerId: string, tileId: string) => void;
  tradeResources: (playerId: string, targetPlayerId: string, offer: Record<string, number>, request: Record<string, number>) => void;
  migratePopulation: (playerId: string, targetPlayerId: string) => void;
  addChatMessage: (playerId: string, text: string) => void;
  useCardAbility: (playerId: string, cardId: string, abilityId: string, payload?: Record<string, any>) => void;
  respondToRequest: (playerId: string, requestId: string, accept: boolean) => void;
  progressPhase: () => void;
  advanceQuickWindow: () => void;
}

export function assertPlayingActionAllowed(state: GameState, playerId: string, action: ClientAction): PlayingActionMeta {
  const currentPlayerId = state.turnOrder[state.currentTurnIndex];
  const isMainActionPhase = state.phase === TURN_PHASE.MAIN_ACTION;
  const isQuickWindowPhase = state.phase === TURN_PHASE.QUICK_WINDOW;
  const isUpkeepPhase = state.phase === TURN_PHASE.UPKEEP;
  const isRefuelPhase = state.phase === TURN_PHASE.REFUEL;
  const isCurrentPlayer = playerId === currentPlayerId;
  const currentPlayer = state.players[currentPlayerId];
  const canAdvanceForCollapsedPlayer = action.type === 'NEXT_PHASE' && !!currentPlayer?.isCollapsed;

  const activeQuickResponderId = isQuickWindowPhase && state.quickWindowActiveIndex !== null
    ? state.quickWindowOrder[state.quickWindowActiveIndex]
    : null;
  const activeQuickResponder = activeQuickResponderId ? state.players[activeQuickResponderId] : null;

  const canAdvanceForCollapsedQuickResponder = isQuickWindowPhase
    && !!activeQuickResponder?.isCollapsed
    && ['NEXT_PHASE', 'PASS_QUICK_WINDOW'].includes(action.type);

  if (isMainActionPhase) {
    if (!isCurrentPlayer && !canAdvanceForCollapsedPlayer && !['SEND_CHAT', 'RESPOND_TO_REQUEST'].includes(action.type)) {
      throw new Error('It is not your turn');
    }
  }

  if (isQuickWindowPhase) {
    if (action.type === 'PLAY_CARD') {
      // Quick cards allowed for everyone in QuickWindow, but handled in playCard logic
    } else if (['NEXT_PHASE', 'PASS_QUICK_WINDOW'].includes(action.type)) {
      if (state.quickWindowActiveIndex === null) {
        throw new Error('Quick Response is not active');
      }
      const allowedPlayerId = state.quickWindowOrder[state.quickWindowActiveIndex];
      if (playerId !== allowedPlayerId && !canAdvanceForCollapsedQuickResponder) {
        throw new Error(`It is ${state.players[allowedPlayerId].name}'s response turn`);
      }
    } else if (!['SEND_CHAT', 'RESPOND_TO_REQUEST', 'PASS_QUICK_WINDOW'].includes(action.type)) {
      throw new Error('Only Quick cards, response actions, or pass response are allowed in this phase');
    }
  }

  if (isUpkeepPhase || isRefuelPhase) {
    if (!isCurrentPlayer && !canAdvanceForCollapsedPlayer && !['SEND_CHAT', 'RESPOND_TO_REQUEST'].includes(action.type)) {
      throw new Error('It is not your turn');
    }

    const allowedActions = isUpkeepPhase
      ? ['NEXT_PHASE', 'SEND_CHAT', 'RESPOND_TO_REQUEST', 'USE_CARD_ABILITY']
      : ['NEXT_PHASE', 'SEND_CHAT', 'RESPOND_TO_REQUEST'];

    if (!allowedActions.includes(action.type)) {
      throw new Error(`Only ${isUpkeepPhase ? 'upkeep actions' : 'refuel confirmation'} are allowed in this phase`);
    }
  }

  const actor = state.players[playerId];
  if (!actor) {
    throw new Error('Player not found in this match');
  }

  if (actor.isCollapsed && !['NEXT_PHASE', 'RESPOND_TO_REQUEST', 'PASS_QUICK_WINDOW'].includes(action.type)) {
    throw new Error('You are collapsed');
  }

  if (state.phase === TURN_PHASE.QUICK_WINDOW && state.quickWindowActiveIndex !== null) {
    const allowedPlayerId = state.quickWindowOrder[state.quickWindowActiveIndex];
    if (playerId !== allowedPlayerId && !canAdvanceForCollapsedQuickResponder && !['SEND_CHAT', 'RESPOND_TO_REQUEST'].includes(action.type)) {
      throw new Error(`It is ${state.players[allowedPlayerId].name}'s response turn`);
    }
  }

  return {
    currentPlayerId,
    currentPlayerCollapsed: !!currentPlayer?.isCollapsed,
    canAdvanceForCollapsedQuickResponder,
  };
}

export function executePlayingAction(
  state: GameState,
  playerId: string,
  action: ClientAction,
  meta: PlayingActionMeta,
  deps: PlayingActionDeps,
): void {
  switch (action.type) {
    case 'PASS_QUICK_WINDOW':
      if (state.phase !== TURN_PHASE.QUICK_WINDOW) throw new Error('Not in Quick Response');
      if (state.quickWindowActiveIndex === null) throw new Error('Quick Response is not active');
      {
        const quickResponderId = state.quickWindowOrder[state.quickWindowActiveIndex];
        const quickResponder = state.players[quickResponderId];
        if (playerId !== quickResponderId && !quickResponder?.isCollapsed) {
          throw new Error(`It is ${state.players[quickResponderId].name}'s response turn`);
        }
      }
      deps.advanceQuickWindow();
      return;

    case 'PLAY_CARD':
      deps.playCard(playerId, action);
      return;

    case 'DISCARD_CARD':
      deps.discardCard(playerId, action.cardId);
      return;

    case 'ANNEX_TILE':
      deps.annexTile(playerId, action.tileId);
      return;

    case 'CONTEST_TILE':
      deps.contestTile(playerId, action.tileId);
      return;

    case 'TRADE_RESOURCES':
      deps.tradeResources(playerId, action.targetPlayerId, action.offer, action.request);
      return;

    case 'MIGRATE_POPULATION':
      deps.migratePopulation(playerId, action.targetPlayerId);
      return;

    case 'SEND_CHAT':
      deps.addChatMessage(playerId, action.text);
      return;

    case 'SEND_REQUEST':
      throw new Error('Direct request creation is not allowed');

    case 'USE_CARD_ABILITY':
      deps.useCardAbility(playerId, action.cardId, action.abilityId, action.payload);
      return;

    case 'RESPOND_TO_REQUEST':
      deps.respondToRequest(playerId, action.requestId, action.accept);
      return;

    case 'NEXT_PHASE':
      if (state.phase === TURN_PHASE.QUICK_WINDOW) {
        if (state.quickWindowActiveIndex === null) throw new Error('Quick Response is not active');
        const allowedPlayerId = state.quickWindowOrder[state.quickWindowActiveIndex];
        const allowedResponder = state.players[allowedPlayerId];
        if (playerId !== allowedPlayerId && !allowedResponder?.isCollapsed) {
          throw new Error(`It is ${state.players[allowedPlayerId].name}'s response turn`);
        }
        deps.progressPhase();
        return;
      }

      if (playerId !== meta.currentPlayerId && !meta.currentPlayerCollapsed) {
        throw new Error('Only the active player can advance the phase');
      }
      deps.progressPhase();
      return;

    case 'UPDATE_CONFIG':
      throw new Error('Cannot update config while game is in progress');

    default:
      return;
  }
}
