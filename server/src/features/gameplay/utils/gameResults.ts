import { GameResult, GameState } from '@board-game/shared';

export function buildGameResult(
  state: GameState,
  winner: GameResult['winner'],
  reason: string,
): GameResult {
  const playerStats: GameResult['playerStats'] = {};

  Object.keys(state.players).forEach((playerId) => {
    const player = state.players[playerId];
    playerStats[playerId] = {
      ap: player.advancementPoints,
      tiles: Object.values(state.board).filter((tile) => tile.ownerId === playerId).length,
      resources: player.resources.natural + player.resources.population + player.resources.technology,
      name: player.name,
      color: player.color,
    };
  });

  return {
    winner,
    reason,
    totalAP: Object.values(state.players).reduce((sum, player) => sum + player.advancementPoints, 0),
    milestonesCompleted: Object.values(state.milestones).filter((milestone) => milestone.completed).length,
    finalStability: state.globalStability,
    playerStats,
    stabilityHistory: state.stabilityHistory,
    apHistory: state.apHistory,
  };
}
