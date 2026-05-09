import { Card, DeckMode } from '@board-game/shared';
import { getDeckForMode } from '../data/cardRegistry';
import { SeededRandom } from './SeededRandom';

export interface CardManagementDeps {
  shuffleCards: <T>(items: T[]) => T[];
  rng: SeededRandom;
}

let cardInstanceCounter = 0;

export function createCardInstance(card: Card): Card {
  return { ...card, id: `${card.id}_${++cardInstanceCounter}` };
}

export function createPlayerDeck(mode: DeckMode | undefined, deps: CardManagementDeps): Card[] {
  return deps.shuffleCards(
    getDeckForMode(mode, (items) => deps.rng.pick(items)).map((card) =>
      createCardInstance(card),
    ),
  );
}
