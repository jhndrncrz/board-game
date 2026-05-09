import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setupSockets } from '../index';
import { GameManager } from '../../gameplay/classes/GameManager';
import { logger } from '../../persistence/Database';

vi.mock('../../persistence/Database', () => ({
    logger: {
        logGameStart: vi.fn(),
        logGameEnd: vi.fn(),
        logEvent: vi.fn(),
    }
}));

describe('Socket Integration - Full Game Lifecycle', () => {
    let io: any;
    let hostSocket: any;
    let guestSocket: any;
    const roomId = 'integrated-room';

    const createMockSocket = (id: string) => ({
        id,
        rooms: new Set([id]),
        join: vi.fn(function(this: any, r: string) { this.rooms.add(r); }),
        leave: vi.fn(function(this: any, r: string) { this.rooms.delete(r); }),
        on: vi.fn(),
        emit: vi.fn(),
    });

    beforeEach(() => {
        hostSocket = createMockSocket('host-123');
        guestSocket = createMockSocket('guest-456');

        // Track room memberships for broadcastFilteredState
        const roomMembers = new Map<string, Set<string>>();

        io = {
            on: vi.fn(),
            to: vi.fn().mockReturnThis(),
            emit: vi.fn(),
            sockets: {
                adapter: {
                    rooms: roomMembers,
                }
            }
        };

        // Mock io.on('connection')
        io.on.mockImplementation((event: string, cb: any) => {
            if (event === 'connection') {
                // Handled manually in tests
            }
        });

        // Reset GameManager
        (GameManager as any).instance = undefined;
    });

    it('manages a full lifecycle from Lobby to Game End', () => {
        setupSockets(io);
        
        // 1. Players Join
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(hostSocket);
        connectionListener(guestSocket);

        const hostAction = hostSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        const guestAction = guestSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        // Simulate room membership tracking (normally socket.io does this)
        const roomId2 = roomId;
        const roomSet = new Set<string>();
        (io.sockets.adapter.rooms as Map<string, Set<string>>).set(roomId2, roomSet);
        hostSocket.join.mockImplementation(function(this: any, r: string) { this.rooms.add(r); roomSet.add(this.id); });
        guestSocket.join.mockImplementation(function(this: any, r: string) { this.rooms.add(r); roomSet.add(this.id); });

        hostAction({ type: 'JOIN_ROOM', roomId, playerName: 'Host' });
        guestAction({ type: 'JOIN_ROOM', roomId, playerName: 'Guest' });

        const gm = GameManager.getInstance();
        let state = gm.getGameState(roomId);
        expect(Object.keys(state!.players)).toHaveLength(2);
        expect(state?.status).toBe('Lobby');

        // 2. Setup (Host updates config, all ready)
        hostAction({ type: 'UPDATE_CONFIG', config: { startingStability: 1 } }); // Low stability for quick end
        hostAction({ type: 'TOGGLE_READY' });
        guestAction({ type: 'TOGGLE_READY' });

        // 3. Start Game
        hostAction({ type: 'START_GAME' });
        state = gm.getGameState(roomId);
        expect(state?.status).toBe('Setup');
        // Per-player broadcast sends to individual socket IDs
        expect(io.to).toHaveBeenCalledWith('host-123');
        expect(io.to).toHaveBeenCalledWith('guest-456');
        
        // Reset call count for state updates
        io.emit.mockClear();

        // 4. Gameplay — manually reduce stability to trigger global loss
        const game = (gm as any).games.get(roomId);
        game.modifyStability(-1); 
        
        state = gm.getGameState(roomId);
        // Stability reached 0, modifyStability triggers finishGame immediately
        expect(state?.status).toBe('Finished');
        expect(state?.result).toBeDefined();
        expect(state?.result?.winner).toBe('GlobalLoss');
    });

    it('enforces host validation for sensitive lobby actions', () => {
        setupSockets(io);
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(hostSocket);
        connectionListener(guestSocket);

        const hostAction = hostSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        const guestAction = guestSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        hostAction({ type: 'JOIN_ROOM', roomId, playerName: 'Host' });
        guestAction({ type: 'JOIN_ROOM', roomId, playerName: 'Guest' });

        // Guest tries to start game
        guestAction({ type: 'START_GAME' });
        expect(guestSocket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({ 
            message: 'Only the host can start the game' 
        }));

        // Guest tries to change config
        guestAction({ type: 'UPDATE_CONFIG', config: { boardRadius: 5 } });
        expect(guestSocket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({ 
            message: 'Only the host can update game configuration' 
        }));
    });

    it('handles surrender during setup and still allows match completion', () => {
        setupSockets(io);

        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(hostSocket);
        connectionListener(guestSocket);

        const hostAction = hostSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        const guestAction = guestSocket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        // Track room members for broadcastFilteredState behavior.
        const roomMembers = new Set<string>();
        (io.sockets.adapter.rooms as Map<string, Set<string>>).set(roomId, roomMembers);
        hostSocket.join.mockImplementation(function(this: any, r: string) { this.rooms.add(r); roomMembers.add(this.id); });
        guestSocket.join.mockImplementation(function(this: any, r: string) { this.rooms.add(r); roomMembers.add(this.id); });
        hostSocket.leave.mockImplementation(function(this: any, r: string) { this.rooms.delete(r); roomMembers.delete(this.id); });
        guestSocket.leave.mockImplementation(function(this: any, r: string) { this.rooms.delete(r); roomMembers.delete(this.id); });

        hostAction({ type: 'JOIN_ROOM', roomId, playerName: 'Host' });
        guestAction({ type: 'JOIN_ROOM', roomId, playerName: 'Guest' });
        hostAction({ type: 'TOGGLE_READY' });
        guestAction({ type: 'TOGGLE_READY' });
        hostAction({ type: 'START_GAME' });

        const gm = GameManager.getInstance();
        let state = gm.getGameState(roomId);
        expect(state?.status).toBe('Setup');

        // Guest surrenders during setup.
        guestAction({ type: 'SURRENDER' });
        state = gm.getGameState(roomId);
        expect(state?.players['guest-456']).toBeUndefined();
        expect(guestSocket.emit).toHaveBeenCalledWith('left_room', expect.objectContaining({
            roomId,
            surrendered: true,
        }));

        // Host completes setup solo and enters playing state.
        hostAction({ type: 'SELECT_COUNTRY', countryId: 'balance' });
        hostAction({ type: 'CLAIM_SETUP_TILE', tileId: '0,0', asHome: true });
        hostAction({ type: 'CLAIM_SETUP_TILE', tileId: '1,0', asHome: false });

        state = gm.getGameState(roomId);
        expect(state?.status).toBe('Playing');

        // Host can still end the game (surrender in this case).
        hostAction({ type: 'SURRENDER' });
        state = gm.getGameState(roomId);
        expect(state?.status).toBe('Finished');
        expect(state?.result?.winner).toBe('GlobalLoss');
    });
});
