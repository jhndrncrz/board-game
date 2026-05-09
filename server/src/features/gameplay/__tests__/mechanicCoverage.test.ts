import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ALL_CARDS } from '../data/cardRegistry';
import { WORLD_EVENTS } from '../data/eventRegistry';

describe('Mechanics Coverage Audit', () => {
  it('references every registered card id in card effect flow', () => {
    const cardEffectPath = path.resolve(__dirname, '../actions/cardEffectFlow.ts');
    const cardEffectSource = readFileSync(cardEffectPath, 'utf-8');

    const missing = ALL_CARDS
      .map((card) => card.id)
      .filter((cardId) => !cardEffectSource.includes(`'${cardId}'`));

    expect(missing).toEqual([]);
  });

  it('references every world event id in phase flow resolution', () => {
    const phaseFlowPath = path.resolve(__dirname, '../actions/phaseFlow.ts');
    const phaseFlowSource = readFileSync(phaseFlowPath, 'utf-8');

    const missing = WORLD_EVENTS
      .map((event) => event.id)
      .filter((eventId) => !phaseFlowSource.includes(`'${eventId}'`));

    expect(missing).toEqual([]);
  });
});
