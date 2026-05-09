import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Game } from '../classes/Game';
import { ALL_CARDS } from '../data/cardRegistry';
import { ResourceType , GAME_STATUS, TURN_PHASE} from '@board-game/shared';

describe('Card Catalog Comprehensive Test', () => {
    let game: Game;

    beforeEach(() => {
        game = new Game('test-room');
        game.updateConfig({ debugDisableSupportLimits: true, debugDisableCollapse: true });
        game.addPlayer('p1', 'Player 1');
        game.addPlayer('p2', 'Player 2');
        game.startGame();

        // Complete manual setup so card mechanics can be tested in Playing state.
        game.handleAction('p1', { type: 'SELECT_COUNTRY', countryId: 'balance' });
        game.handleAction('p1', { type: 'CLAIM_SETUP_TILE', tileId: '0,0', asHome: true });
        game.handleAction('p1', { type: 'CLAIM_SETUP_TILE', tileId: '1,0', asHome: false });
        game.handleAction('p2', { type: 'SELECT_COUNTRY', countryId: 'agraria' });
        game.handleAction('p2', { type: 'CLAIM_SETUP_TILE', tileId: '0,1', asHome: true });
        game.handleAction('p2', { type: 'CLAIM_SETUP_TILE', tileId: '1,-1', asHome: false });

        // WIPE board for deterministic tests
        Object.values(game.state.board).forEach(t => { 
            t.ownerId = null; 
            t.resourcePrefix = undefined; 
        });
        
        Object.values(game.state.players).forEach(p => {
            p.resources = { natural: 20, population: 10, technology: 20 };
            p.advancementPoints = 10;
            p.activePolicies = [];
            p.oncePerRoundActionsUsed = [];
            p.hasPlayedMainActionThisTurn = false;
        });
    });

    const getCard = (id: string) => ALL_CARDS.find(c => c.id === id)!;

    describe('Policy Cards', () => {
        it('p_community_farms: adds +1 NatRes production', () => {
            const p1 = game.state.players['p1'];
            const card = getCard('p_community_farms');
            p1.hand.push({ ...card, id: 'p_community_farms' });

            const tile = Object.values(game.state.board).find(t => !t.ownerId)!;
            tile.ownerId = 'p1';
            tile.resourcePrefix = 'NaturalResource';

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_community_farms' });
            expect(p1.activePolicies.some(p => p.id === 'p_community_farms')).toBe(true);

            game.handleAction('p1', { type: 'NEXT_PHASE' }); // QuickWindow
            while (game.state.phase === TURN_PHASE.QUICK_WINDOW && game.state.quickWindowActiveIndex !== null) {
                const activeResponder = game.state.quickWindowOrder[game.state.quickWindowActiveIndex];
                game.handleAction(activeResponder, { type: 'PASS_QUICK_WINDOW' });
            }
            game.handleAction('p1', { type: 'NEXT_PHASE' }); // Resolve Upkeep manually
            
            // Baseline 20. Production: 2 (1 tile + 1 Policy).
            // Upkeep: Pop(10) - PopTiles(0) = 10.
            expect(p1.resources.natural).toBe(12);
        });

        it('p_circular_economy: allows cost substitution', () => {
            const p1 = game.state.players['p1'];
            p1.activePolicies.push({ ...getCard('p_circular_economy'), id: 'p_circular_economy' });
            
            const card = getCard('p_research_consortium'); // costs Pop: 2, Tech: 1
            p1.resources.population = 0; 
            p1.resources.technology = 10;
            p1.resources.natural = 10;
            p1.hand.push({ ...card, id: 'p_research_consortium_test' });
            
            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_research_consortium_test', substitution: 'NaturalResource' });
            expect(p1.activePolicies.some(p => p.id === 'p_research_consortium_test')).toBe(true);
            expect(p1.resources.natural).toBe(8); // Replaced Pop: 2 cost
        });

        it('p_labor_mobility: allows pop/tech conversion', () => {
            const p1 = game.state.players['p1'];
            p1.activePolicies.push({ ...getCard('p_labor_mobility'), id: 'p_labor_mobility' });
            p1.resources = { natural: 10, population: 20, technology: 20 };
            
            game.handleAction('p1', { 
                type: 'USE_CARD_ABILITY', 
                abilityId: 'convert', 
                cardId: 'p_labor_mobility', 
                payload: { from: 'Population', to: 'Technology' } 
            });

            expect(p1.resources.population).toBe(19);
            expect(p1.resources.technology).toBe(22);
        });
        
        it('p_open_science: bypasses tech support once', () => {
            const p1 = game.state.players['p1'];
            p1.activePolicies.push({ ...getCard('p_open_science'), id: 'p_open_science' });
            p1.resources.natural = 1; 
            p1.resources.population = 1; 
            p1.resources.technology = 10;

            p1.resources = { natural: 1, population: 1, technology: 10 };

            game.state.config.debugDisableSupportLimits = false;
            (game as any).enforceSupportLimits('p1');
            
            expect(p1.resources.technology).toBe(10); // Bypass used (supports 1, had 10)
            expect(p1.oncePerRoundActionsUsed).toContain('open_science_bypass');
        });
    });

    describe('Action Cards', () => {
        it('a_harvest: grants NatRes but blocks tile', () => {
            const p1 = game.state.players['p1'];
            p1.resources.natural = 5;
            const tile = Object.values(game.state.board).find(t => !t.ownerId)!;
            tile.ownerId = 'p1';
            tile.resourcePrefix = 'NaturalResource';

            const card = getCard('a_harvest');
            p1.hand.push({ ...card, id: 'a_harvest_test' });
            
            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_harvest_test' });
            expect(p1.resources.natural).toBe(7);
            expect(game.state.delayedEffects.some(e => e.type === 'ProductionBlock')).toBe(true);
        });

        it('ax_burn: delayed effect for NatRes and AP', () => {
            const p1 = game.state.players['p1'];
            p1.resources.natural = 5;
            const card = getCard('ax_burn');
            p1.hand.push({ ...card, id: 'ax_burn_test' });
            
            // Prerequisite: Control NatRes tile
            const tile = Object.values(game.state.board).find(t => !t.ownerId)!;
            tile.ownerId = 'p1';
            tile.resourcePrefix = 'NaturalResource';

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_burn_test' });
            expect(p1.resources.natural).toBe(4); // cost 1
            expect(game.state.delayedEffects.some(e => e.id === 'burn_gain')).toBe(true);
        });

        it('a_border_push: claims a neutral tile without paying annex cost', () => {
            const p1 = game.state.players['p1'];
            const tile = Object.values(game.state.board).find((boardTile) => !boardTile.ownerId)!;
            tile.resourcePrefix = 'Population';
            p1.resources.population = 10;

            const card = getCard('a_border_push');
            p1.hand.push({ ...card, id: 'a_border_push_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_border_push_test', targetTileId: tile.id });

            expect(tile.ownerId).toBe('p1');
            expect(p1.resources.population).toBe(9);
        });

        it('a_fair_exchange: creates a trade mission request', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            p1.resources.population = 10;
            p2.resources.population = 10;

            const card = getCard('a_fair_exchange');
            p1.hand.push({ ...card, id: 'a_fair_exchange_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_fair_exchange_test', targetPlayerId: 'p2' });

            expect(game.state.pendingRequests.length).toBe(1);
            expect(game.state.pendingRequests[0].type).toBe('TradeMission');
        });

        it('ax_shadow_market: resolves a self black market request', () => {
            const p1 = game.state.players['p1'];
            p1.resources.natural = 5;
            p1.resources.technology = 5;

            const card = getCard('ax_shadow_market');
            p1.hand.push({ ...card, id: 'ax_shadow_market_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_shadow_market_test' });
            const requestId = game.state.pendingRequests[0].id;

            game.handleAction('p1', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            expect(p1.resources.natural).toBe(4);
            expect(p1.advancementPoints).toBe(11);
            expect(game.state.globalStability).toBe(6);
        });

        it('ax_civic_drive: resolves a self grassroots request', () => {
            const p1 = game.state.players['p1'];
            game.state.globalStability = 3;
            p1.resources.population = 10;
            p1.resources.technology = 5;

            const card = getCard('ax_civic_drive');
            p1.hand.push({ ...card, id: 'ax_civic_drive_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_civic_drive_test' });
            const requestId = game.state.pendingRequests[0].id;

            game.handleAction('p1', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            expect(p1.resources.population).toBe(8);
            expect(p1.advancementPoints).toBe(11);
        });

        it('ax_seize: target can decline and lose 2 AP', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            p2.advancementPoints = 12;
            p2.resources.technology = 0;
            p1.resources.technology = 5;

            const card = getCard('ax_seize');
            p1.hand.push({ ...card, id: 'ax_seize_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_seize_test', targetPlayerId: 'p2' });

            expect(game.state.pendingRequests.length).toBe(1);
            const requestId = game.state.pendingRequests[0].id;

            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: false });

            expect(game.state.pendingRequests.length).toBe(0);
            expect(p2.advancementPoints).toBe(10);
        });

        it('ax_audit: target can pay to keep tile control', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            const ownedTiles = Object.values(game.state.board).filter((boardTile) => !boardTile.ownerId).slice(0, 2);
            ownedTiles[0].ownerId = 'p2';
            ownedTiles[1].ownerId = 'p2';
            p1.resources.technology = 5;
            p2.resources.natural = 4;

            const card = getCard('ax_audit');
            p1.hand.push({ ...card, id: 'ax_audit_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'ax_audit_test', targetPlayerId: 'p2', targetTileId: ownedTiles[0].id });

            expect(game.state.pendingRequests.length).toBe(1);
            const requestId = game.state.pendingRequests[0].id;

            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            expect(game.state.pendingRequests.length).toBe(0);
            expect(p2.resources.natural).toBe(3);
            expect(ownedTiles[0].ownerId).toBe('p2');
        });
    });

    describe('Quick Cards', () => {
        it('q_market: steals production from another player', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            
            // p2 has 1 NatRes tile
            const tile = Object.values(game.state.board).find(t => !t.ownerId)!;
            tile.ownerId = 'p2';
            tile.resourcePrefix = 'NaturalResource';

            // p1 needs a Tech tile to satisfy prerequisite "Have more Tech tiles than target"
            const techTile = Object.values(game.state.board).find(t => !t.ownerId && t.id !== tile.id)!;
            techTile.ownerId = 'p1';
            techTile.resourcePrefix = 'Technology';
            
            p2.resources = { natural: 10, population: 5, technology: 0 };
            p1.resources.technology = 5;
            
            const card = getCard('q_market');
            p1.hand.push({ ...card, id: 'q_market_test' });
            
            // p1 plays Market Surge targeting p2
            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'q_market_test', targetPlayerId: 'p2' });
            
            // Verify the delayed effect was set up
            expect(game.state.delayedEffects.some(e => e.type === 'MarketSurge')).toBe(true);
        });

        it('qx_audit_trail: can be played after another card this turn', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            p1.resources.natural = 5;
            p1.resources.technology = 5;

            const firstCard = getCard('a_harvest');
            const quickCard = getCard('qx_audit_trail');
            const tile = Object.values(game.state.board).find((boardTile) => !boardTile.ownerId)!;
            tile.ownerId = 'p1';
            tile.resourcePrefix = 'NaturalResource';

            p1.hand.push({ ...firstCard, id: 'a_harvest_test' });
            p1.hand.push({ ...quickCard, id: 'qx_audit_trail_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'a_harvest_test' });
            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'qx_audit_trail_test', targetPlayerId: 'p2' });

            expect(game.state.delayedEffects.some((effect) => effect.type === 'ActionBan')).toBe(true);
        });

        it('qx_shipment: sends Gift request and draws card', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            p1.resources.natural = 5;
            p2.resources.natural = 1;

            const card = getCard('qx_shipment');
            p1.hand.push({ ...card, id: 'qx_shipment_test' });

            const initialHandSize = p1.hand.length;
            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'qx_shipment_test', targetPlayerId: 'p2' });

            expect(game.state.pendingRequests.length).toBe(1);
            const requestId = game.state.pendingRequests[0].id;
            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            expect(p1.hand.length).toBeGreaterThan(initialHandSize - 1); // -1 for shipment card, +1 for drawn card
            expect(p2.resources.natural).toBe(2);
        });

        it('qx_backchannel: sends Trade request to partner', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            p1.resources.technology = 5;

            const card = getCard('qx_backchannel');
            p1.hand.push({ ...card, id: 'qx_backchannel_test' });

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'qx_backchannel_test', targetPlayerId: 'p2' });

            // Verify a Trade request was created (placeholder deal)
            expect(game.state.pendingRequests.length).toBe(1);
            expect(game.state.pendingRequests[0].type).toBe('Trade');
            
            const requestId = game.state.pendingRequests[0].id;
            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            // Verify request was accepted and processed
            expect(game.state.pendingRequests.length).toBe(0);
        });
    });

    describe('Migration Policies', () => {
        it('p_migration_accord: can be played with a willing partner instead of 5 population', () => {
            const p1 = game.state.players['p1'];

            const policy = getCard('p_migration_accord');
            p1.activePolicies = [];
            p1.hand.push({ ...policy, id: 'p_migration_accord_test' });
            p1.resources.population = 4;
            p1.resources.technology = 5;

            game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'p_migration_accord_test', targetPlayerId: 'p2' });

            expect(p1.activePolicies.some((entry) => entry.id === 'p_migration_accord_test')).toBe(true);
        });

        it('p_migration_accord: enables free migration', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            
            // Add policy to p1
            const policy = getCard('p_migration_accord');
            p1.activePolicies.push({ ...policy, id: 'p_migration_accord_test' });
            
            p1.resources.population = 5;
            p1.hasPlayedMainActionThisTurn = false;

            // Migrate population (should not consume main action because of policy)
            game.handleAction('p1', { type: 'MIGRATE_POPULATION', targetPlayerId: 'p2' });

            // Verify migration request was created
            expect(game.state.pendingRequests.length).toBe(1);
            expect(game.state.pendingRequests[0].type).toBe('Migration');

            const requestId = game.state.pendingRequests[0].id;
            const p1APBefore = p1.advancementPoints;
            const p2APBefore = p2.advancementPoints;
            
            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            // Verify Population transfer
            expect(p1.resources.population).toBe(4);
            expect(p2.resources.population).toBe(11);
            
            // Verify both receive AP bonus
            expect(p1.advancementPoints).toBeGreaterThan(p1APBefore);
            expect(p2.advancementPoints).toBeGreaterThan(p2APBefore);
        });

        it('p_climate_mgr: grants receiver NatRes along with migration', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            
            // Add policy to p1
            const policy = getCard('p_climate_mgr');
            p1.activePolicies.push({ ...policy, id: 'p_climate_mgr_test' });
            
            p1.resources.population = 5;
            p2.resources.natural = 10;
            p1.hasPlayedMainActionThisTurn = false;

            game.handleAction('p1', { type: 'MIGRATE_POPULATION', targetPlayerId: 'p2' });

            const requestId = game.state.pendingRequests[0].id;
            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            // Verify p2 gains 1 NatRes from climate_mgr policy (10 -> 11)
            expect(p2.resources.natural).toBe(11);
            expect(p1.resources.population).toBe(4);
            expect(p2.resources.population).toBe(11);
        });

        it('px_open_borders: enables migration exchange', () => {
            const p1 = game.state.players['p1'];
            const p2 = game.state.players['p2'];
            
            // Add policy to p1
            const policy = getCard('px_open_borders');
            p1.activePolicies.push({ ...policy, id: 'px_open_borders_test' });
            
            p1.resources.population = 5;
            p1.hasPlayedMainActionThisTurn = false;

            game.handleAction('p1', { type: 'MIGRATE_POPULATION', targetPlayerId: 'p2' });

            const requestId = game.state.pendingRequests[0].id;
            const p1APBefore = p1.advancementPoints;
            const p2APBefore = p2.advancementPoints;
            
            game.handleAction('p2', { type: 'RESPOND_TO_REQUEST', requestId, accept: true });

            // Verify Population transfer occurred
            expect(p1.resources.population).toBe(4);
            expect(p2.resources.population).toBe(11);
            
            // Verify both get AP bonuses from px_open_borders extended migration
            expect(p1.advancementPoints).toBeGreaterThan(p1APBefore);
            expect(p2.advancementPoints).toBeGreaterThan(p2APBefore);
        });
    });

    describe('Target Requirements', () => {
        it('qx_influx: requires a target player', () => {
            const p1 = game.state.players['p1'];
            p1.resources.natural = 5;

            const card = getCard('qx_influx');
            p1.hand.push({ ...card, id: 'qx_influx_test' });

            expect(() => game.handleAction('p1', { type: 'PLAY_CARD', cardId: 'qx_influx_test' })).toThrow(/target player/i);
        });
    });
});
