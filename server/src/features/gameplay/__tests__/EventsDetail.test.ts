import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from '../classes/Game';
import { WORLD_EVENTS } from '../data/eventRegistry';

describe('World Events Resolution', () => {
    let game: Game;

    beforeEach(() => {
        game = new Game('room1');
        game.addPlayer('p1', 'Player 1');
        game.addPlayer('p2', 'Player 2');
        game.startGame();
        
        // Reset players to known state
        Object.values(game.state.players).forEach(p => {
            p.resources = { natural: 5, population: 5, technology: 5 };
            p.advancementPoints = 10;
        });
    });

    it('E_MIGRATION_SURGE: transfers population from leader', () => {
        const p1 = game.state.players['p1'];
        const p2 = game.state.players['p2'];
        p1.advancementPoints = 20; // P1 is leader
        
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_migration_surge'));
        
        expect(p1.resources.population).toBe(4);
        expect(p2.resources.population).toBe(6);
    });

    it('E_CLIMATE_ACCORD: increases global stability', () => {
        const initialStability = game.state.globalStability;
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_climate_accord'));
        expect(game.state.globalStability).toBe(initialStability + 1);
    });

    it('E_GLOBAL_SOLIDARITY: rewards players if stability is high', () => {
        game.state.globalStability = 6;
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_global_solidarity'));
        expect(game.state.players['p1'].advancementPoints).toBe(11); // 10 + 1
        expect(game.state.globalStability).toBe(8); // 6 + 2
    });

    it('E_INSURANCE_COLLAPSE: removes a policy if player has 2+', () => {
        const p1 = game.state.players['p1'];
        p1.activePolicies = [
            { id: 'pol1', name: 'Pol 1' } as any,
            { id: 'pol2', name: 'Pol 2' } as any
        ];
        
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_insurance_collapse'));
        
        expect(p1.activePolicies.length).toBe(1);
    });

    it('E_CARBON_BUDGET: protects non-leaders from first event of round', () => {
        const p1 = game.state.players['p1'];
        const p2 = game.state.players['p2'];
        p1.advancementPoints = 20; // P1 is leader
        
        // Give P2 Carbon Budget policy
        p2.activePolicies.push({ id: 'p_carbon_budget', name: 'Carbon Budget' } as any);
        
        // Simulate start of round event (currentTurnIndex 0, phase Refuel as per Game.ts logic)
        game.state.currentTurnIndex = 0;
        game.state.phase = TURN_PHASE.REFUEL;
        
        // Use Pandemic event (normally loses 1 Pop)
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_pandemic'));
        
        expect(p1.resources.population).toBe(4); // Leader affected
        expect(p2.resources.population).toBe(5); // P2 protected by policy logic in Game.ts
    });

    it('E_PROTEST: penalizes high AP players', () => {
        const p1 = game.state.players['p1'];
        p1.advancementPoints = 10; // > 6
        p1.resources.natural = 0; // Cannot pay to avoid
        
        (game as any).resolveEventEffect(WORLD_EVENTS.find(e => e.id === 'e_protest'));
        expect(p1.advancementPoints).toBe(9);
    });
});
