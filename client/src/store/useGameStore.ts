import { create } from 'zustand';
import { GameState, ClientAction, LobbyRoomSummary, ChatMessage , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { socket } from '../socket';
import { soundManager } from '../utils/SoundManager';

import { profileManager } from '../utils/ProfileManager';

interface GameStore {
    gameState: GameState | null;
    gameHistory: any[];
    gameHistoryLoaded: boolean;
    globalLobby: {
        rooms: LobbyRoomSummary[];
        chatMessages: ChatMessage[];
    };
    socketId: string;
    playerName: string;
    roomId: string;
    connectionStatus: 'connected' | 'reconnecting' | 'error';
    playerReactions: Record<string, { emoji: string; timestamp: number }>;
    setGameState: (state: GameState | null) => void;
    setGameHistory: (history: any[]) => void;
    setGameHistoryLoaded: (loaded: boolean) => void;
    setLobbyRooms: (rooms: LobbyRoomSummary[]) => void;
    setGlobalChatMessages: (messages: ChatMessage[]) => void;
    setPlayerDetails: (name: string, room: string) => void;
    setRoomId: (room: string) => void;
    setConnectionStatus: (status: 'connected' | 'reconnecting' | 'error') => void;
    setPlayerReaction: (playerId: string, emoji: string) => void;
    dispatchAction: (action: ClientAction) => void; // [SRS-SYS-NET-001]
    socket: typeof socket;
}

const initialProfile = profileManager.getProfile();

export const useGameStore = create<GameStore>((set, get) => ({
    gameState: null,
    gameHistory: [],
    gameHistoryLoaded: false,
    globalLobby: {
        rooms: [],
        chatMessages: [],
    },
    socketId: '',
    playerName: initialProfile.name || '',
    roomId: '',
    connectionStatus: 'reconnecting',
    playerReactions: {},
    setPlayerReaction: (playerId: string, emoji: string) => {
        set((state) => ({
            playerReactions: {
                ...state.playerReactions,
                [playerId]: { emoji, timestamp: Date.now() },
            },
        }));
    },
    setGameState: (state: GameState | null) => {
        const current = get().gameState;
        if (state && current) {
            // Audio Triggers based on state diffs
            if (state.currentWorldEvent?.name !== current.currentWorldEvent?.name) {
                soundManager.play('world_event');
            }
            if (state.status === GAME_STATUS.FINISHED && current.status !== GAME_STATUS.FINISHED) {
                soundManager.play('victory');
            }
            if (state.phase !== current.phase) {
                soundManager.play('phase');
            }
            // Milestone completion check
            const currentMs = Object.values((current.milestones || {}) as Record<string, any>).filter(m => m.completed).length;
            const nextMs = Object.values((state.milestones || {}) as Record<string, any>).filter(m => m.completed).length;
            if (nextMs > currentMs) {
                soundManager.play('milestone');
            }

            const currentPlayers = Object.keys(current.players || {}).length;
            const nextPlayers = Object.keys(state.players || {}).length;
            if (nextPlayers > currentPlayers) soundManager.play('player_join');
            if (nextPlayers < currentPlayers) soundManager.play('player_leave');

            const currentChatCount = current.chatMessages?.length || 0;
            const nextChatCount = state.chatMessages?.length || 0;
            if (nextChatCount > currentChatCount) {
                const latest = state.chatMessages[nextChatCount - 1];
                if (latest?.playerId !== get().socketId) {
                    soundManager.play('chat_receive');
                }
            }

            const me = get().socketId;
            if (me && current.players?.[me] && state.players?.[me]) {
                const wasReady = !!current.players[me].isReady;
                const isReady = !!state.players[me].isReady;
                if (wasReady !== isReady) {
                    soundManager.play(isReady ? 'ready' : 'unready');
                }
            }
        }
        set({ gameState: state });
    },
    setGameHistory: (history) => set({ gameHistory: history }),
    setGameHistoryLoaded: (loaded) => set({ gameHistoryLoaded: loaded }),
    setLobbyRooms: (rooms) => set((state) => ({ globalLobby: { ...state.globalLobby, rooms } })),
    setGlobalChatMessages: (messages) => set((state) => ({ globalLobby: { ...state.globalLobby, chatMessages: messages } })),
    setPlayerDetails: (name, room) => {
        profileManager.updateProfile({ name }); // [SRS-SYS-SESS-001]
        set({ playerName: name, roomId: room });
    },
    setRoomId: (room) => set({ roomId: room }),
    setConnectionStatus: (status) => set({ connectionStatus: status }),
    dispatchAction: (action) => {
        if (action.type === 'PLAY_CARD' || action.type === 'DISCARD_CARD') soundManager.play('play_card');
        else if (action.type === 'SEND_CHAT' || action.type === 'GLOBAL_CHAT') soundManager.play('chat_send');
        else if (action.type === 'TRADE_RESOURCES' || action.type === 'MIGRATE_POPULATION') soundManager.play('phase');
        else if (action.type === 'TOGGLE_READY') soundManager.play('click');
        else if (action.type === 'START_GAME') soundManager.play('start');
        else if (action.type === 'JOIN_ROOM' || action.type === 'CREATE_ROOM') soundManager.play('join');
        else if (action.type === 'UPDATE_PROFILE' && action.color) {
            profileManager.updateProfile({ color: action.color });
            soundManager.play('click');
        }
        else soundManager.play('click');
        socket.emit('action', action);
    },
    socket
}));

// Sync socketId to store
socket.on('connect', () => {
    useGameStore.setState({ socketId: socket.id!, connectionStatus: 'connected' });
});
