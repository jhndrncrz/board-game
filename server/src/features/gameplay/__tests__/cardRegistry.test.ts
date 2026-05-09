import { CARD_TYPE } from '@board-game/shared';
import { describe, expect, it } from 'vitest';
import { getDeckForMode } from '../data/cardRegistry';

function countByType(deck: ReturnType<typeof getDeckForMode>) {
  return {
    policies: deck.filter((card) => card.type === CARD_TYPE.POLICY).length,
    actions: deck.filter((card) => card.type === CARD_TYPE.ACTION).length,
    quicks: deck.filter((card) => card.type === CARD_TYPE.QUICK).length,
    selfish: deck.filter((card) => card.alignment === 'Selfish').length,
  };
}

describe('Deck Mode Builder', () => {
  it('builds Sprint deck with exact quotas', () => {
    const deck = getDeckForMode('Sprint');
    const counts = countByType(deck);

    expect(deck.length).toBe(54);
    expect(counts.policies).toBe(20);
    expect(counts.actions).toBe(20);
    expect(counts.quicks).toBe(14);
    expect(counts.selfish / deck.length).toBeLessThan(0.4);
  });

  it('builds Standard deck with exact quotas', () => {
    const deck = getDeckForMode('Standard');
    const counts = countByType(deck);

    expect(deck.length).toBe(72);
    expect(counts.policies).toBe(27);
    expect(counts.actions).toBe(25);
    expect(counts.quicks).toBe(20);
    expect(counts.selfish / deck.length).toBeLessThan(0.4);
  });

  it('builds Full deck with exact quotas', () => {
    const deck = getDeckForMode('Full');
    const counts = countByType(deck);

    expect(deck.length).toBe(100);
    expect(counts.policies).toBe(38);
    expect(counts.actions).toBe(34);
    expect(counts.quicks).toBe(28);
    expect(counts.selfish / deck.length).toBeLessThan(0.4);
  });
});
