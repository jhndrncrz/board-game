import { describe, it, expect, vi, beforeEach } from 'vitest';
import { setupSockets } from '../index';
import { GameManager } from '../../gameplay/classes/GameManager';

describe('Socket Handler', () => {
    let io: any;
    let socket: any;

    beforeEach(() => {
        const roomMembers = new Map<string, Set<string>>();

        // Mock socket.io
        socket = {
            id: 'socket-123',
            rooms: new Set(['socket-123', 'room-456']),
            join: vi.fn((r: string) => {
                if (!roomMembers.has(r)) roomMembers.set(r, new Set());
                roomMembers.get(r)!.add('socket-123');
            }),
            leave: vi.fn((r: string) => {
                roomMembers.get(r)?.delete('socket-123');
            }),
            on: vi.fn(),
            emit: vi.fn(),
        };

        io = {
            on: vi.fn((event: string, cb: any) => {
                if (event === 'connection') {
                    cb(socket);
                }
            }),
            to: vi.fn().mockReturnThis(),
            emit: vi.fn(),
            sockets: {
                adapter: {
                    rooms: roomMembers,
                }
            }
        };

        // Reset GameManager singleton
        (GameManager as any).instance = undefined;
    });

    it('handles JOIN_ROOM correctly', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });

        expect(socket.join).toHaveBeenCalledWith('room-456');
        const game = GameManager.getInstance().getGameState('room-456');
        expect(game).toBeDefined();
        expect(game?.players['socket-123']).toBeDefined();
        expect(game?.players['socket-123'].name).toBe('Player1');
        // Per-player filtered broadcast sends to individual socket IDs, not room ID
        expect(io.to).toHaveBeenCalledWith('socket-123');
    });

    it('handles multiple players joining', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        // First player
        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });
        
        // Mock a second player connection
        const socket2: any = {
            id: 'socket-456',
            rooms: new Set(['socket-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const actionListener2 = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener2({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player2' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(Object.keys(game!.players)).toHaveLength(2);
        expect(game?.turnOrder).toContain('socket-123');
        expect(game?.turnOrder).toContain('socket-456');
    });

    it('handles UPDATE_PROFILE and TOGGLE_READY', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });
        actionListener({ type: 'UPDATE_PROFILE', color: '#ff0000', name: 'NewName' });
        actionListener({ type: 'TOGGLE_READY' });

        const game = GameManager.getInstance().getGameState('room-456');
        const player = game?.players['socket-123'];
        expect(player?.color).toBe('#ff0000');
        expect(player?.name).toBe('NewName');
        expect(player?.isReady).toBe(true);
    });

    it('enforces host check for START_GAME and UPDATE_CONFIG', () => {
        setupSockets(io);
        
        // Host joins
        const hostActionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        hostActionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });

        // Non-host joins
        const socket2: any = {
            id: 'socket-guest',
            rooms: new Set(['socket-guest', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const guestActionListener = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        // Non-host tries to start game
        guestActionListener({ type: 'START_GAME' });
        expect(socket2.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'Only the host can start the game'
        }));

        // Non-host tries to update config
        guestActionListener({ type: 'UPDATE_CONFIG', config: { boardRadius: 5 } });
        expect(socket2.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'Only the host can update game configuration'
        }));
    });

    it('enforces host-only check for KICK_PLAYER', () => {
        setupSockets(io);

        const hostActionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        hostActionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });

        const socket2: any = {
            id: 'socket-guest',
            rooms: new Set(['socket-guest', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const guestActionListener = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        guestActionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Guest' });

        guestActionListener({ type: 'KICK_PLAYER', targetPlayerId: 'socket-123' });
        expect(socket2.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'Only the host can remove players'
        }));
    });

    it('allows host to kick a player during lobby', () => {
        setupSockets(io);

        const hostActionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        hostActionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });

        const socket2: any = {
            id: 'socket-guest',
            rooms: new Set(['socket-guest', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const guestActionListener = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        guestActionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Guest' });

        hostActionListener({ type: 'KICK_PLAYER', targetPlayerId: 'socket-guest' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(game?.players['socket-guest']).toBeUndefined();
        expect(game?.players['socket-123']).toBeDefined();
    });

    it('validates START_GAME requirements (players and ready states)', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });

        // Try to start with 1 player
        actionListener({ type: 'START_GAME' });
        expect(socket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'At least 2 players are required to start'
        }));

        // Add second player but not ready
        const socket2: any = {
            id: 'socket-p2',
            rooms: new Set(['socket-p2', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const actionListener2 = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];
        actionListener2({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'P2' });

        actionListener({ type: 'START_GAME' });
        expect(socket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'All players must be ready to start'
        }));

        // Ready everyone and start
        actionListener({ type: 'TOGGLE_READY' });
        actionListener2({ type: 'TOGGLE_READY' });
        actionListener({ type: 'START_GAME' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(game?.status).toBe('Setup');
    });

    it('broadcasts lobby directory updates to every connected client', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });
        io.emit.mockClear();

        actionListener({ type: 'SET_ROOM_PRIVACY', roomName: 'Renamed Lobby' });

        expect(io.emit).toHaveBeenCalledWith('lobby_directory', expect.objectContaining({
            type: 'LOBBY_DIRECTORY_UPDATE',
            rooms: expect.arrayContaining([
                expect.objectContaining({ roomId: 'room-456', roomName: 'Renamed Lobby' }),
            ]),
        }));
    });

    it('emits action_blocked for invalid actions after game start', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });
        actionListener({ type: 'PLAY_CARD', cardId: 'test' });
        
        expect(socket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({ 
            type: 'ACTION_BLOCKED', 
            message: 'Game not started yet' 
        }));
    });

    it('handles SEND_CHAT correctly', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });
        actionListener({ type: 'SEND_CHAT', text: 'Hello!' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(game?.chatMessages.length).toBe(1);
        expect(game?.chatMessages[0].text).toBe('Hello!');
    });

    it('handles SEND_CHAT during gameplay', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });
        const socket2: any = {
            id: 'socket-456',
            rooms: new Set(['socket-456', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const actionListener2 = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener2({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player2' });
        actionListener({ type: 'TOGGLE_READY' });
        actionListener2({ type: 'TOGGLE_READY' });
        actionListener({ type: 'START_GAME' });
        actionListener({ type: 'SELECT_COUNTRY', countryId: 'balance' });
        actionListener({ type: 'CLAIM_SETUP_TILE', tileId: '0,0', asHome: true });
        actionListener({ type: 'CLAIM_SETUP_TILE', tileId: '1,0', asHome: false });
        actionListener2({ type: 'SELECT_COUNTRY', countryId: 'agraria' });
        actionListener2({ type: 'CLAIM_SETUP_TILE', tileId: '0,1', asHome: true });
        actionListener2({ type: 'CLAIM_SETUP_TILE', tileId: '1,-1', asHome: false });

        actionListener({ type: 'SEND_CHAT', text: 'Ready to play' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(game?.chatMessages.at(-1)?.text).toBe('Ready to play');
        expect(game?.chatMessages.at(-1)?.playerId).toBe('socket-123');
    });

    it('emits global chat snapshot when leaving a room', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Player1' });
        socket.emit.mockClear();

        actionListener({ type: 'LEAVE_ROOM' });

        expect(socket.emit).toHaveBeenCalledWith('left_room', expect.objectContaining({ roomId: 'room-456' }));
        expect(socket.emit).toHaveBeenCalledWith('global_chat', expect.objectContaining({
            type: 'GLOBAL_CHAT_UPDATE',
            messages: expect.any(Array),
        }));
    });

    it('emits global chat snapshot when leaving without an active room', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        socket.rooms = new Set(['socket-123']);
        socket.emit.mockClear();
        actionListener({ type: 'LEAVE_ROOM' });

        expect(socket.emit).toHaveBeenCalledWith('lobby_directory', expect.objectContaining({
            type: 'LOBBY_DIRECTORY_UPDATE',
            rooms: expect.any(Array),
        }));
        expect(socket.emit).toHaveBeenCalledWith('global_chat', expect.objectContaining({
            type: 'GLOBAL_CHAT_UPDATE',
            messages: expect.any(Array),
        }));
    });

    it('enforces chat message limit (50)', () => {
        // Test directly against Game engine to bypass socket rate limiting
        const gm = GameManager.getInstance();
        gm.joinRoom('limit-room', 'spammer-1', 'Spammer');
        for (let i = 0; i < 60; i++) {
            gm.addChatMessage('limit-room', 'spammer-1', `Msg ${i}`);
        }

        const game = gm.getGameState('limit-room');
        expect(game?.chatMessages.length).toBe(50);
        expect(game?.chatMessages[0].text).toBe('Msg 10');
    });

    it('returns action_blocked if acting in room where not joined', () => {
        setupSockets(io);
        const actionListener = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        // Join room 456
        actionListener({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'P1' });
        
        // Try to start a game in a room we haven't joined (simulated by rooms set)
        socket.rooms = new Set(['socket-123']); // Reset rooms to just own ID
        actionListener({ type: 'START_GAME' });

        expect(socket.emit).toHaveBeenCalledWith('action_blocked', expect.objectContaining({
            message: 'Not in a game room'
        }));
    });

    it('handles SURRENDER by removing player from active match', () => {
        setupSockets(io);
        const hostAction = socket.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        hostAction({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'Host' });

        const socket2: any = {
            id: 'socket-p2',
            rooms: new Set(['socket-p2', 'room-456']),
            join: vi.fn(),
            leave: vi.fn(),
            on: vi.fn(),
            emit: vi.fn(),
        };
        const connectionListener = io.on.mock.calls.find((c: any) => c[0] === 'connection')[1];
        connectionListener(socket2);
        const p2Action = socket2.on.mock.calls.find((c: any) => c[0] === 'action')[1];

        p2Action({ type: 'JOIN_ROOM', roomId: 'room-456', playerName: 'P2' });
        hostAction({ type: 'TOGGLE_READY' });
        p2Action({ type: 'TOGGLE_READY' });
        hostAction({ type: 'START_GAME' });

        // Complete setup so surrender is considered an active match action.
        hostAction({ type: 'SELECT_COUNTRY', countryId: 'balance' });
        hostAction({ type: 'CLAIM_SETUP_TILE', tileId: '0,0', asHome: true });
        hostAction({ type: 'CLAIM_SETUP_TILE', tileId: '1,0', asHome: false });
        p2Action({ type: 'SELECT_COUNTRY', countryId: 'agraria' });
        p2Action({ type: 'CLAIM_SETUP_TILE', tileId: '0,1', asHome: true });
        p2Action({ type: 'CLAIM_SETUP_TILE', tileId: '1,-1', asHome: false });

        p2Action({ type: 'SURRENDER' });

        const game = GameManager.getInstance().getGameState('room-456');
        expect(game?.players['socket-p2']).toBeUndefined();
        expect(socket2.emit).toHaveBeenCalledWith('left_room', expect.objectContaining({
            roomId: 'room-456',
            surrendered: true,
        }));
        expect(socket2.emit).toHaveBeenCalledWith('global_chat', expect.objectContaining({
            type: 'GLOBAL_CHAT_UPDATE',
            messages: expect.any(Array),
        }));
    });
});
