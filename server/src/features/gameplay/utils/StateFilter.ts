import { GameState } from '@board-game/shared';

/**
 * Returns a filtered view of the game state for a specific player.
 * Hides private information (other players' hands, internal delayed effects).
 *
 * This prevents information leaks where a client could inspect the WebSocket
 * payload to see opponents' cards, pending effects, etc.
 */
export function getPlayerView(state: GameState, playerId: string): GameState {
  return {
    ...state,
    // Hide other players' hands and internal tracking
    players: Object.fromEntries(
      Object.entries(state.players).map(([id, p]) => [
        id,
        id === playerId
          ? p
          : {
              ...p,
              hand: [], // Never reveal opponents' cards
              drawPile: [],
              discardPile: [],
              oncePerRoundActionsUsed: [], // Internal tracking
            },
      ])
    ),
    // Only show requests relevant to this player
    pendingRequests: state.pendingRequests.filter(
      (r) => r.fromPlayerId === playerId || r.toPlayerId === playerId
    ),
    // Don't expose internal delayed effects (some contain targeting info)
    delayedEffects: state.delayedEffects.filter(
      (e) => e.payload?.playerId === playerId || e.payload?.targetPlayerId === playerId
    ),
  };
}
