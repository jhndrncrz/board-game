import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { getPhaseLabel, TURN_FLOW_ACTION_LABELS, type GamePhase } from '../../../utils/turnFlowText';

interface PhaseInstructionArgs {
  isSetup: boolean;
  isMySetupTurn: boolean;
  hasCountry: boolean;
  hasHomeTile: boolean;
  hasSupportTile: boolean;
  setupActivePlayerName: string;
  isCollapsed: boolean;
  isMyTurn: boolean;
  activePlayerName: string;
  isActivePlayerCollapsed: boolean;
  phase: GamePhase;
  quickWindowActiveIndex: number | null;
  quickWindowOrder: string[];
  players: Record<string, { name?: string; isCollapsed?: boolean }>;
  socketId: string;
}

export function getHUDPhaseInstruction(args: PhaseInstructionArgs) {
  const {
    isSetup,
    isMySetupTurn,
    hasCountry,
    hasHomeTile,
    hasSupportTile,
    setupActivePlayerName,
    isCollapsed,
    isMyTurn,
    activePlayerName,
    isActivePlayerCollapsed,
    phase,
    quickWindowActiveIndex,
    quickWindowOrder,
    players,
    socketId,
  } = args;

  if (isSetup) {
    if (isMySetupTurn) {
      if (!hasCountry) return 'Choose your country, then claim a Home tile on the board.';
      if (!hasHomeTile) return 'Claim your Home tile by clicking an unclaimed tile on the board.';
      if (!hasSupportTile) return 'Claim your Support tile by clicking another unclaimed tile.';
      return 'Setup complete for you. Waiting for the next player.';
    }
    return `Setup in progress: waiting for ${setupActivePlayerName}.`;
  }

  if (isCollapsed) {
    return isMyTurn
      ? `Your nation is collapsed. You cannot take normal actions, but you can still click ${TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()} to keep the turn moving.`
      : 'Your nation is collapsed. You can still respond to requests and wait for recovery or elimination checks.';
  }

  if (isActivePlayerCollapsed && !isMyTurn && phase !== TURN_PHASE.QUICK_WINDOW) {
    return `${activePlayerName} is collapsed. Anyone can click ${TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()} to prevent a stalled turn.`;
  }

  if (phase === TURN_PHASE.MAIN_ACTION) {
    return isMyTurn
      ? `Take your ${getPhaseLabel('MainAction')}, then click ${TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()} when you are done.`
      : `Waiting for ${activePlayerName} to finish their main action.`;
  }

  if (phase === TURN_PHASE.QUICK_WINDOW) {
    if (quickWindowActiveIndex === null) {
      return 'Quick Window responses are being resolved.';
    }

    const responderId = quickWindowOrder[quickWindowActiveIndex];
    const responderName = players[responderId]?.name ?? 'Unknown';

    if (players[responderId]?.isCollapsed && responderId !== socketId) {
      return `${responderName} is collapsed. Click ${TURN_FLOW_ACTION_LABELS.passResponse.toUpperCase()} to explicitly continue.`;
    }

    return responderId === socketId
      ? `Play one ${getPhaseLabel('QuickWindow')} card now, or click ${TURN_FLOW_ACTION_LABELS.passResponse.toUpperCase()} to continue.`
      : `Waiting for ${responderName} to respond in ${getPhaseLabel('QuickWindow')}.`;
  }

  if (phase === TURN_PHASE.UPKEEP) {
    return isMyTurn
      ? `Review and confirm ${getPhaseLabel('Upkeep')}, then click ${TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()} to continue.`
      : `Waiting for ${activePlayerName} to resolve upkeep.`;
  }

  return isMyTurn
    ? `Click ${TURN_FLOW_ACTION_LABELS.advancePhase.toUpperCase()} to run ${getPhaseLabel('Refuel')} and end your turn. Round-end world events resolve after the last player refuels.`
    : `Waiting for ${activePlayerName} to complete refuel.`;
}
