import { ClientAction, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { handleNonPlayingAction } from './nonPlayingActionFlow';
import { assertPlayingActionAllowed, executePlayingAction } from './playingActionFlow';

export interface ActionDispatchDeps {
  surrenderPlayer: (playerId: string) => void;
  updateConfig: (nextConfig: any) => void;
  handleSetupAction: (playerId: string, action: ClientAction) => void;
  addChatMessage: (playerId: string, text: string) => void;
  playCard: (playerId: string, action: any) => void;
  discardCard: (playerId: string, cardId: string) => void;
  annexTile: (playerId: string, tileId: string) => void;
  contestTile: (playerId: string, tileId: string) => void;
  tradeResources: (playerId: string, targetPlayerId: string, offer: Record<string, number>, request: Record<string, number>) => void;
  migratePopulation: (playerId: string, targetPlayerId: string) => void;
  useCardAbility: (playerId: string, cardId: string, abilityId: string, payload: any) => void;
  respondToRequest: (playerId: string, requestId: string, accept: boolean) => void;
  progressPhase: () => void;
  advanceQuickWindow: () => void;
  applyPostActionChecks: () => void;
}

export function handleActionDispatch(state: GameState, playerId: string, action: ClientAction, deps: ActionDispatchDeps): void {
  if (state.status === GAME_STATUS.FINISHED) return;

  if (action.type === 'SURRENDER') {
    if (state.status === GAME_STATUS.LOBBY) {
      throw new Error('Cannot surrender before the match starts');
    }
    deps.surrenderPlayer(playerId);
    return;
  }

  if (handleNonPlayingAction(state, playerId, action, {
    updateConfig: (nextConfig) => deps.updateConfig(nextConfig),
    handleSetupAction: (pid, setupAction) => deps.handleSetupAction(pid, setupAction),
    addChatMessage: (pid, text) => deps.addChatMessage(pid, text),
  })) {
    return;
  }

  if (state.status !== GAME_STATUS.PLAYING) throw new Error('Game is not in Playing state');

  const actionMeta = assertPlayingActionAllowed(state, playerId, action);
  executePlayingAction(state, playerId, action, actionMeta, {
    playCard: (pid, playAction) => deps.playCard(pid, playAction),
    discardCard: (pid, cardId) => deps.discardCard(pid, cardId),
    annexTile: (pid, tileId) => deps.annexTile(pid, tileId),
    contestTile: (pid, tileId) => deps.contestTile(pid, tileId),
    tradeResources: (pid, targetPlayerId, offer, request) => deps.tradeResources(pid, targetPlayerId, offer, request),
    migratePopulation: (pid, targetPlayerId) => deps.migratePopulation(pid, targetPlayerId),
    addChatMessage: (pid, text) => deps.addChatMessage(pid, text),
    useCardAbility: (pid, cardId, abilityId, payload) => deps.useCardAbility(pid, cardId, abilityId, payload),
    respondToRequest: (pid, requestId, accept) => deps.respondToRequest(pid, requestId, accept),
    progressPhase: () => deps.progressPhase(),
    advanceQuickWindow: () => deps.advanceQuickWindow(),
  });

  deps.applyPostActionChecks();
}
