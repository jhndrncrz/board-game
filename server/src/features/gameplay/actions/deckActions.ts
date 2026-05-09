import { Card, GameState } from '@board-game/shared';

interface DrawCardDeps {
  createPlayerDeck: () => Card[];
  shuffleCards: <T>(items: T[]) => T[];
  addSystemChat: (text: string) => void;
}

function getPlayerDrawPile(state: GameState, playerId: string, deps: DrawCardDeps): Card[] | null {
  const player = state.players[playerId];
  if (!player) {
    return null;
  }

  if (!player.drawPile) {
    player.drawPile = deps.createPlayerDeck();
  }

  return player.drawPile;
}

function getPlayerDiscardPile(state: GameState, playerId: string): Card[] | null {
  const player = state.players[playerId];
  if (!player) {
    return null;
  }

  if (!player.discardPile) {
    player.discardPile = [];
  }

  return player.discardPile;
}

export function moveCardToDiscardAction(state: GameState, playerId: string, card: Card): void {
  const discardPile = getPlayerDiscardPile(state, playerId);
  if (!discardPile) {
    return;
  }
  discardPile.push(card);
}

export function drawCardAction(state: GameState, playerId: string | undefined, deps: DrawCardDeps): Card | null {
  if (!playerId) {
    return null;
  }

  const player = state.players[playerId];
  if (!player) {
    return null;
  }

  let drawPile = getPlayerDrawPile(state, playerId, deps);
  const discardPile = getPlayerDiscardPile(state, playerId);
  if (!drawPile || !discardPile) {
    return null;
  }

  if (drawPile.length === 0) {
    if (discardPile.length === 0) {
      return null;
    }

    player.drawPile = deps.shuffleCards(discardPile);
    player.discardPile = [];
    drawPile = getPlayerDrawPile(state, playerId, deps);
    if (!drawPile) {
      return null;
    }

    deps.addSystemChat(`${player.name} reshuffled their discard pile into a new deck.`);
  }

  const card = drawPile.pop() || null;
  if (!card) {
    return null;
  }

  player.hand.push(card);
  deps.addSystemChat(`${player.name} drew a card.`);
  return card;
}

export function refillHandAction(state: GameState, playerId: string, deps: DrawCardDeps): void {
  const player = state.players[playerId];
  if (!player) {
    return;
  }

  while (player.hand.length < 5) {
    const drawn = drawCardAction(state, player.id, deps);
    if (!drawn) {
      break;
    }
  }
}
