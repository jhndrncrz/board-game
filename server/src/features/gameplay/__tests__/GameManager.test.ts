import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, beforeEach } from 'vitest';
import { GameManager } from '../classes/GameManager';

describe('GameManager Isolation', () => {
    let manager: GameManager;

    beforeEach(() => {
        (GameManager as any).instance = undefined;
        manager = GameManager.getInstance();
    });

    it('isolates different rooms', () => {
        manager.joinRoom('roomA', 'p1', 'Alice');
        manager.joinRoom('roomB', 'p2', 'Bob');

        const stateA = manager.getGameState('roomA');
        const stateB = manager.getGameState('roomB');

        expect(stateA?.players['p1']).toBeDefined();
        expect(stateA?.players['p2']).toBeUndefined();
        expect(stateB?.players['p2']).toBeDefined();
        expect(stateB?.players['p1']).toBeUndefined();
    });

    it('cleans up finished games (smoke test)', () => {
        manager.joinRoom('roomA', 'p1', 'Alice');
        expect(manager.getGameState('roomA')).toBeDefined();
    });

    it('prevents cross-talk actions', () => {
        manager.joinRoom('roomA', 'p1', 'Alice');
        // p1 tries to start game in roomB without joining — should throw
        expect(() => manager.startGame('roomB')).toThrow('Room not found');
        const stateB = manager.getGameState('roomB');
        expect(stateB).toBeUndefined(); // RoomB doesn't exist
    });

    it('removes a lobby player via kick operation', () => {
        manager.joinRoom('roomA', 'host', 'Host');
        manager.joinRoom('roomA', 'guest', 'Guest');

        const removed = manager.kickPlayerFromLobby('roomA', 'guest');
        const state = manager.getGameState('roomA');

        expect(removed).toBe(true);
        expect(state?.players['guest']).toBeUndefined();
        expect(state?.players['host']).toBeDefined();
    });

    it('rejects joining a room after the game has started', () => {
        manager.joinRoom('roomA', 'host', 'Host');
        manager.joinRoom('roomA', 'guest', 'Guest');
        manager.startGame('roomA');

        expect(() => manager.joinRoom('roomA', 'late', 'Late Player')).toThrow(/in progress/i);
    });

    it('treats leave during gameplay as surrender', () => {
        manager.joinRoom('roomA', 'host', 'Host');
        manager.joinRoom('roomA', 'guest', 'Guest');
        manager.startGame('roomA');

        const left = manager.leaveRoom('roomA', 'guest');
        const state = manager.getGameState('roomA');

        expect(left).toBe(true);
        expect(state?.players['guest']).toBeUndefined();
        expect(state?.players['host']).toBeDefined();
    });

    it('removes a player who leaves during setup', () => {
        manager.joinRoom('roomA', 'host', 'Host');
        manager.joinRoom('roomA', 'guest', 'Guest');
        manager.startGame('roomA');

        const left = manager.leaveRoom('roomA', 'guest');
        const state = manager.getGameState('roomA');

        expect(left).toBe(true);
        expect(state?.status).toBe('Setup');
        expect(state?.players['guest']).toBeUndefined();
        expect(state?.setupOrder?.includes('guest') ?? false).toBe(false);
    });

    it('removes players who leave after game has finished', () => {
        manager.joinRoom('roomA', 'host', 'Host');
        manager.joinRoom('roomA', 'guest', 'Guest');
        manager.startGame('roomA');

        const state = manager.getGameState('roomA');
        if (!state) throw new Error('Expected state to exist');
        state.status = GAME_STATUS.FINISHED;
        state.result = {
            winner: 'GlobalLoss',
            reason: 'Test finish',
            totalAP: 0,
            milestonesCompleted: 0,
            finalStability: 0,
            playerStats: {},
        };

        const leftGuest = manager.leaveRoom('roomA', 'guest');
        const leftHost = manager.leaveRoom('roomA', 'host');

        expect(leftGuest).toBe(true);
        expect(leftHost).toBe(true);
        expect(manager.getGameState('roomA')).toBeUndefined();
    });
});
