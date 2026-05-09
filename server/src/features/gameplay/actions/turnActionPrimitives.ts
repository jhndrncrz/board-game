import { Card, GameState , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

export function consumeMainActionAction(state: GameState, playerId: string): void {
  if (state.phase !== TURN_PHASE.MAIN_ACTION) {
    throw new Error('Action is only available during Main Action phase');
  }

  const player = state.players[playerId];
  if (!player) {
    throw new Error('Player not found in this match');
  }

  if (player.hasPlayedMainActionThisTurn) {
    throw new Error('Main action already played');
  }

  player.hasPlayedMainActionThisTurn = true;
}

export function discardCardAction(state: GameState, playerId: string, cardId: string): Card {
  const player = state.players[playerId];
  if (!player) {
    throw new Error('Player not found in this match');
  }

  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  if (cardIndex === -1) {
    throw new Error('Card not in hand');
  }

  const [discardedCard] = player.hand.splice(cardIndex, 1);
  return discardedCard;
}
