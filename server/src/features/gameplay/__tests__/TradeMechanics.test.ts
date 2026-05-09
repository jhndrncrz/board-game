import { GAME_STATUS } from '@board-game/shared';
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../classes/Game';

describe('Streamlined Trade and Asymmetry Rules', () => {
  let game: Game;

  beforeEach(() => {
    game = new Game('room1');
    game.updateConfig({ debugDisableSupportLimits: true, debugDisableCollapse: true });
    game.addPlayer('p1', 'Player 1');
    game.addPlayer('p2', 'Player 2');
    game.startGame();

    // Fast-forward past setup
    game.state.status = GAME_STATUS.PLAYING;
    game.state.setupOrder = [];
    game.state.setupActiveIndex = null;
    game.state.turnOrder = ['p1', 'p2'];
    game.state.currentTurnIndex = 0;
    game.state.phase = 'MainAction';

    const p1 = game.state.players['p1'];
    const p2 = game.state.players['p2'];
    
    // Set a known country profile
    p1.countryId = 'relay_federation';
    p1.factionPerkUsedThisRound = false;
    p1.resources = { natural: 10, population: 10, technology: 10 };
    p1.advancementPoints = 0;

    p2.countryId = 'solari_concordat';
    p2.factionPerkUsedThisRound = false;
    p2.resources = { natural: 10, population: 10, technology: 10 };
    p2.advancementPoints = 0;

    p1.hasPlayedMainActionThisTurn = false;
    p2.hasPlayedMainActionThisTurn = false;
  });

  describe('Relay Federation Faction Perk', () => {
    it('bypasses main action consumption when playing a trade card for the first time', () => {
      const p1 = game.state.players['p1'];
      // inject the card
      p1.hand = [{ id: 'a_trade_caravan_99', name: 'Trade Caravan', type: 'Action', alignment: 'Balanced', description: '' }];
      
      // Act
      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_trade_caravan_99', targetPlayerId: 'p2', offer: { natural: 1 }, request: { population: 1 } });
      
      // Assert
      expect(p1.factionPerkUsedThisRound).toBe(true);
      expect(p1.hasPlayedMainActionThisTurn).toBe(false); // main action still open
      
      // Verify request is dispatched
      expect(game.state.pendingRequests.length).toBe(1);
      const req = game.state.pendingRequests[0];
      expect(req.type).toBe('Trade');
      expect(req.payload.sourceCard).toBe('a_trade_caravan_99');
    });

    it('consumes main action on non-trade cards', () => {
      const p1 = game.state.players['p1'];
      p1.hand = [{ id: 'a_harvest_99', name: 'Resource Harvest', type: 'Action', alignment: 'Selfish', description: '' }];
      
      // Act
      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_harvest_99' });
      
      // Assert
      expect(p1.factionPerkUsedThisRound).toBe(false);
      expect(p1.hasPlayedMainActionThisTurn).toBe(true);
    });

    it('consumes main action if the perk is already used', () => {
      const p1 = game.state.players['p1'];
      p1.factionPerkUsedThisRound = true;
      p1.hand = [{ id: 'ax_exchange_99', name: 'Resource Exchange', type: 'Action', alignment: 'Balanced', description: '' }];
      
      // Act
      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_exchange_99', targetPlayerId: 'p2', offer: { natural: 1 }, request: {} });
      
      // Assert
      expect(p1.hasPlayedMainActionThisTurn).toBe(true);
      expect(p1.factionPerkUsedThisRound).toBe(true); // remanins true
    });
  });

  describe('No Default Free Trade Rule', () => {
    it('throws error when trading without a trade policy', () => {
      expect(() => {
        game.handleAction('p1', { type: 'TRADE_RESOURCES', targetPlayerId: 'p2', offer: { natural: 2 }, request: { population: 2 } });
      }).toThrow(/must have an active Trade policy/);
    });

    it('allows trading when a trade policy is active', () => {
      const p1 = game.state.players['p1'];
      p1.activePolicies = [{ id: 'p_common_market', name: 'Common Market', type: 'Policy', alignment: 'Balanced', description: '' }];

      game.handleAction('p1', { type: 'TRADE_RESOURCES', targetPlayerId: 'p2', offer: { natural: 2 }, request: { population: 2 } });
      
      expect(game.state.pendingRequests.length).toBe(1);
      expect(game.state.pendingRequests[0].type).toBe('Trade');
      expect(p1.hasPlayedMainActionThisTurn).toBe(true);
    });
  });

  describe('Trade AP Awards', () => {
    it('Common Market awards 1 AP when total traded resources >= 3', () => {
      const p1 = game.state.players['p1'];
      p1.activePolicies = [{ id: 'p_common_market', name: 'Common Market', type: 'Policy', alignment: 'Balanced', description: '' }];

      game.handleAction('p1', { type: 'TRADE_RESOURCES', targetPlayerId: 'p2', offer: { natural: 2 }, request: { population: 1 } });
      const reqId = game.state.pendingRequests[0].id;
      
      const beforeAP_p1 = game.state.players['p1'].advancementPoints;
      
      game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId: reqId, accept: true });
      
      const afterAP_p1 = game.state.players['p1'].advancementPoints;
      expect(afterAP_p1 - beforeAP_p1).toBe(1); // 1 AP from common market
    });

    it('Trade Caravan provides 1 AP to both players when resolved', () => {
      const p1 = game.state.players['p1'];
      p1.hand = [{ id: 'a_trade_caravan_99', name: 'Trade Caravan', type: 'Action', alignment: 'Balanced', description: '' }];
      
      game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_trade_caravan_99', targetPlayerId: 'p2', offer: { natural: 1 }, request: {} });
      
      const reqId = game.state.pendingRequests[0].id;
      
      const beforeAP_p1 = game.state.players['p1'].advancementPoints;
      const beforeAP_p2 = game.state.players['p2'].advancementPoints;
      
      game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId: reqId, accept: true });
      
      const afterAP_p1 = game.state.players['p1'].advancementPoints;
      const afterAP_p2 = game.state.players['p2'].advancementPoints;
      
      expect(afterAP_p1 - beforeAP_p1).toBe(1);
      expect(afterAP_p2 - beforeAP_p2).toBe(1);
    });
  });
});
