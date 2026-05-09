import { GameState } from '@board-game/shared';

export type GamePhase = GameState['phase'];

export const TURN_FLOW_LABELS = {
  MainAction: 'Main Action',
  QuickWindow: 'Quick Window',
  Upkeep: 'Upkeep',
  Refuel: 'Refuel',
} as const satisfies Record<GamePhase, string>;

export const TURN_FLOW_ACTION_LABELS = {
  advancePhase: 'Advance Phase',
  passResponse: 'Pass Quick Window',
  collapsedTurn: 'Advance Collapsed Turn',
  collapsedResponse: 'Pass Collapsed Quick Window',
} as const;

export const TURN_FLOW_COPY = {
  setupTurn: 'Your Setup Turn',
  waiting: 'WAITING',
  collapsedBadge: 'COLLAPSED - LIMITED ACTIONS',
  phaseAdvanceSplash: 'Phase Advance',
} as const;

export const getPhaseLabel = (phase: GamePhase): string => TURN_FLOW_LABELS[phase] ?? phase;

export const getTurnBadgeLabel = (isMyTurn: boolean, phase: GamePhase): string => (
  isMyTurn ? `YOUR TURN - ${getPhaseLabel(phase).toUpperCase()}` : TURN_FLOW_COPY.waiting
);
