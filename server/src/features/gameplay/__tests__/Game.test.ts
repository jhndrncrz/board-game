import { CARD_TYPE } from '@board-game/shared';
import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Game } from '../classes/Game';
import { getDeck } from '../data/cardRegistry';

describe('Game Systems Audit', () => {
  let game: Game;

  beforeEach(() => {
    game = new Game('room1');
    game.updateConfig({ debugDisableSupportLimits: true, debugDisableCollapse: true });
    game.addPlayer('p1', 'Player 1');
    game.addPlayer('p2', 'Player 2');
    game.startGame();

    // Tests in this suite target gameplay systems after setup.
    game.state.status = GAME_STATUS.PLAYING;
    game.state.setupOrder = [];
    game.state.setupActiveIndex = null;

    // Clear board for deterministic tests
    Object.values(game.state.board).forEach(t => t.ownerId = null);

    const p1 = game.state.players['p1'];
    // Default setup
    p1.resources = { natural: 5, population: 3, technology: 2 };
  });

  describe('Lobby & Config', () => {
    it('L01: prevents join after start', () => {
      game.addPlayer('p3', 'P3');
      expect(game.state.players['p3']).toBeUndefined();
    });
    it('L02: rejects config mid-game', () => {
      expect(() => game.handleAction('p1', { type: 'UPDATE_CONFIG', config: {} })).toThrow();
    });
    it('L03: ensures host setup in lobby', () => {
        const lobby = new Game('L');
        lobby.updateConfig({ startingStability: 2 });
        expect(lobby.state.globalStability).toBe(2);
    });
    it('L04: restricts MainAction to current player only', () => {
        const p2 = game.state.players['p2'];
        expect(() => game.handleAction('p2', { type: 'ANNEX_TILE', tileId: 'some-tile' })).toThrow(/not your turn/i);
    });
  });

  describe('Card Mechanics', () => {
    it('C01: plays Policy with NaturalResource cost', () => {
      const p1 = game.state.players['p1'];
      const card = getDeck().find(c => c.id === 'p_clean_energy')!; 
      p1.resources.natural = 5; p1.resources.technology = 5;
      p1.hand.push({ ...card, id: 'p_clean_energy_0' });
      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_clean_energy_0' });
      expect(p1.activePolicies.length).toBe(1);
    });

    it('C02: allows Quick in MainAction', () => {
      const p1 = game.state.players['p1'];
      // Give p1 a tile to satisfy potential prerequisites
      const tile = Object.values(game.state.board).find(t => !t.ownerId)!;
      tile.ownerId = 'p1';
      tile.resourcePrefix = 'Technology';
      p1.hand.push({ ...getDeck().find(c => c.type === 'Quick')!, id: 'q_test_0' });
      expect(() => game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'q_test_0' })).not.toThrow();
    });

    it('C06: rejects if cost cannot be met', () => {
        const p1 = game.state.players['p1'];
        p1.resources.natural = 0;
        const card = getDeck().find(c => c.id === 'p_strategic_reserve')!; // costs 2 nat
        p1.hand.push({ ...card, id: 'p_strategic_reserve_0' });
        expect(() => game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_strategic_reserve_0' })).toThrow(/Insufficient/i);
    });

    it('C07: accepts prerequisite variants such as Population 3+', () => {
      const p1 = game.state.players['p1'];
      p1.resources.population = 3;
      p1.resources.natural = 3;
      const card = getDeck().find(c => c.id === 'p_public_health')!;
      p1.hand.push({ ...card, id: 'p_public_health_0' });

      expect(() => game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_public_health_0' })).not.toThrow();
      expect(p1.activePolicies.some((policy) => policy.id === 'p_public_health_0')).toBe(true);
    });

    it('C08: discards a card into discard pile without consuming main action', () => {
      const p1 = game.state.players['p1'];
      p1.hand = [
        { ...getDeck()[0], id: 'discard_me_0' },
        { ...getDeck()[1], id: 'keep_me_0' },
      ];
      p1.discardPile = [];

      game.handleAction('p1', { type: 'DISCARD_CARD', cardId: 'discard_me_0' });

      expect(p1.hand.some((card) => card.id === 'discard_me_0')).toBe(false);
      expect(p1.hand.length).toBe(1);
      expect((p1.discardPile || []).some((card) => card.id === 'discard_me_0')).toBe(true);
      expect(p1.hasPlayedMainActionThisTurn).toBe(false);
    });

    it('C10: resolves accepted trade requests and transfers resources', () => {
      const p1 = game.state.players['p1'];
      const p2 = game.state.players['p2'];
      p1.resources.natural = 5;
      p2.resources.technology = 4;

      game.handleAction('p1', {
        type: 'TRADE_RESOURCES',
        targetPlayerId: 'p2',
        offer: { natural: 1 },
        request: { technology: 2 },
      });

      const requestId = game.state.pendingRequests[0].id;
      game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

      expect(p1.resources.natural).toBe(4);
      expect(p1.resources.technology).toBe(4);
      expect(p2.resources.natural).toBe(1);
      expect(p2.resources.technology).toBe(2);
      expect(p1.advancementPoints).toBe(1);
      expect(p2.advancementPoints).toBe(1);
      expect(game.state.pendingRequests.length).toBe(0);
    });

    it('C11: rejects trade requests without changing resources', () => {
      const p1 = game.state.players['p1'];
      const p2 = game.state.players['p2'];
      p1.resources.natural = 5;
      p2.resources.technology = 4;

      game.handleAction('p1', {
        type: 'TRADE_RESOURCES',
        targetPlayerId: 'p2',
        offer: { natural: 1 },
        request: { technology: 1 },
      });

      const requestId = game.state.pendingRequests[0].id;
      game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: false });

      expect(p1.resources.natural).toBe(5);
      expect(p1.resources.technology).toBe(2);
      expect(p2.resources.natural).toBe(0);
      expect(p2.resources.technology).toBe(4);
      expect(game.state.pendingRequests.length).toBe(0);
    });

    it('C12: records discard announcements when a card is discarded', () => {
      const p1 = game.state.players['p1'];
      p1.hand = [
        { ...getDeck()[0], id: 'discard_me_0' },
        { ...getDeck()[1], id: 'keep_me_0' },
      ];
      p1.discardPile = [];

      game.handleAction('p1', { type: 'DISCARD_CARD', cardId: 'discard_me_0' });

      expect(p1.hand.some((card) => card.id === 'discard_me_0')).toBe(false);
      expect((p1.discardPile || []).some((card) => card.id === 'discard_me_0')).toBe(true);
      expect(game.state.announcements.at(-1)?.message).toContain('discarded');
      expect(p1.hasPlayedMainActionThisTurn).toBe(false);
    });

    it('C13: resolves delayed cleanup effects on the next round', () => {
      const p1 = game.state.players['p1'];
      p1.hand.push({ ...getDeck().find((card) => card.id === 'qx_priority')!, id: 'qx_priority_0' });
      game.state.turnOrder = ['p1'];
      game.state.currentTurnIndex = 0;

      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'qx_priority_0' });

      game.handleAction('p1', { type: 'NEXT_PHASE' });
      game.handleAction('p1', { type: 'PASS_QUICK_WINDOW' });
      game.handleAction('p1', { type: 'NEXT_PHASE' });
      game.handleAction('p1', { type: 'NEXT_PHASE' });

      expect(game.state.roundNumber).toBe(2);
      expect(p1.hand.length).toBe(5);
      expect(game.state.delayedEffects.some((effect) => effect.type === 'ExtraDraw')).toBe(true);

      game.handleAction('p1', { type: 'NEXT_PHASE' });
      game.handleAction('p1', { type: 'PASS_QUICK_WINDOW' });
      game.handleAction('p1', { type: 'NEXT_PHASE' });
      game.handleAction('p1', { type: 'NEXT_PHASE' });

      expect(game.state.roundNumber).toBe(3);
      expect(p1.hand.length).toBe(6);
      expect(game.state.delayedEffects.some((effect) => effect.type === 'ExtraDraw')).toBe(false);
    });
  });

  describe('Win/Loss Conditions', () => {
      it('W01: ends game on stability loss', () => {
          game.modifyStability(-10);
          expect(game.state.status).toBe('Finished');
          expect(game.state.globalStability).toBe(0);
      });

      it('W04: reaches victory threshold', () => {
          const p1 = game.state.players['p1'];
          p1.advancementPoints = 100; // Trigger threshold
          game.state.milestones['ms_food'].completed = true;
          game.state.milestones['ms_health'].completed = true;
          game.state.milestones['ms_education'].completed = true;
          
          game.handleAction('p1', { type: 'NEXT_PHASE' });
          expect(game.state.status).toBe('Finished');
          expect(game.state.result).toBeDefined();
          expect(game.state.result?.winner).toBe('Players');
      });
  });

        describe('Announcements', () => {
          it('A01: records territory announcements for annex actions', () => {
            const p1 = game.state.players['p1'];
            const tile = Object.values(game.state.board).find((t) => !t.ownerId)!;

            p1.resources.natural = 5;
            game.handleAction('p1', { type: 'ANNEX_TILE', tileId: tile.id });

            expect(game.state.announcements.length).toBeGreaterThan(0);
            expect(game.state.announcements.at(-1)?.message).toContain('annexed tile');
          });

          it('A02: records surrender announcements', () => {
            game.surrenderPlayer('p1');

            expect(game.state.announcements.length).toBeGreaterThan(0);
            expect(game.state.announcements.at(-1)?.kind).toBe('surrender');
          });
        });

  describe('Edge Cases', () => {
      it('E08: eliminates a nation after two collapsed upkeeps', () => {
        const p1 = game.state.players['p1'];
        game.state.turnOrder = ['p1'];
        game.state.currentTurnIndex = 0;
        game.state.phase = TURN_PHASE.MAIN_ACTION;
        game.state.status = GAME_STATUS.PLAYING;
        p1.isCollapsed = true;
        p1.collapseTurns = 1;

        game.handleAction('p1', { type: 'NEXT_PHASE' });
        game.handleAction('p1', { type: 'PASS_QUICK_WINDOW' });
        game.handleAction('p1', { type: 'NEXT_PHASE' });

        expect(game.state.status).toBe('Finished');
        expect(game.state.players['p1']).toBeUndefined();
      });

      it('E04: rejects a trade when the receiver cannot pay the requested resource', () => {
        const p1 = game.state.players['p1'];
        const p2 = game.state.players['p2'];
        p1.resources.natural = 1;
        p2.resources.technology = 0;

        game.handleAction('p1', {
          type: 'TRADE_RESOURCES',
          targetPlayerId: 'p2',
          offer: { natural: 1 },
          request: { technology: 1 },
        });

        const requestId = game.state.pendingRequests[0].id;

        expect(() => game.handleAction('p2', {
          type: 'RESPOND_TO_REQUEST',
          requestId,
          accept: true,
        })).toThrow(/Insufficient Technology/i);
        expect(game.state.pendingRequests.length).toBe(1);
        expect(p1.resources.natural).toBe(1);
        expect(p2.resources.technology).toBe(0);
      });

      it('E04: terminates game at exactly 0 stability', () => {
          game.state.globalStability = 1;
          game.modifyStability(-1);
          expect(game.state.globalStability).toBe(0);
          expect(game.state.status).toBe('Finished');
      });

      it('E05: allows another player to advance when active player is collapsed', () => {
        game.state.players['p1'].isCollapsed = true;

        expect(game.state.turnOrder[game.state.currentTurnIndex]).toBe('p1');
        expect(() => game.handleAction('p2', { type: 'NEXT_PHASE' })).not.toThrow();
        expect(game.state.phase).toBe('QuickWindow');
      });

      it('E06: does not auto-skip collapsed players in quick response order', () => {
        game.state.players['p1'].isCollapsed = true;

        game.handleAction('p2', { type: 'NEXT_PHASE' });
        expect(game.state.phase).toBe('QuickWindow');

        const activeQuickId = game.state.quickWindowOrder[game.state.quickWindowActiveIndex ?? 0];
        expect(activeQuickId).toBe('p1');
        expect(() => game.handleAction('p2', { type: 'PASS_QUICK_WINDOW' })).not.toThrow();
        expect(game.state.quickWindowOrder[game.state.quickWindowActiveIndex ?? 0]).toBe('p2');
      });
  });
});
