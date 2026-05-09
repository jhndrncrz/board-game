import { io, Socket } from 'socket.io-client';
import { ActionBlockedPayload, ClientToServerEvents, ServerToClientEvents } from '@board-game/shared';
import { useGameStore } from '../store/useGameStore';
import { notify } from '../utils/notifications';
import { soundManager } from '../utils/SoundManager';
import { APP_MESSAGES } from '../constants/messages';

const SERVER_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_SERVER_URL || 'http://localhost:3001');
const SESSION_KEY = 'board_game_session_token';
let lastGlobalChatCount = 0;

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(SERVER_URL, {
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000,
});

socket.on('connect', () => {
    console.log('Connected to server');
    useGameStore.getState().setConnectionStatus('connected');

    // Attempt reconnection with stored session token
    const token = sessionStorage.getItem(SESSION_KEY);
    if (token) {
        socket.emit('action', { type: 'RECONNECT', token });
    } else {
        socket.emit('action', { type: 'GET_LOBBY_DIRECTORY' });
    }
});

// Store session token for reconnection
socket.on('session', (data: { token: string }) => {
    sessionStorage.setItem(SESSION_KEY, data.token);
});

socket.on('state_update', (event) => {
    if (event.type === 'GAME_STATE_UPDATE') {
        useGameStore.getState().setGameState(event.state);
    } else if (event.type === 'GAME_HISTORY_UPDATE') {
        useGameStore.getState().setGameHistory(event.history || []);
        useGameStore.getState().setGameHistoryLoaded(true);
    }
});

socket.on('lobby_directory', (event) => {
    if (event.type === 'LOBBY_DIRECTORY_UPDATE') {
        useGameStore.getState().setLobbyRooms(event.rooms || []);
    }
});

socket.on('global_chat', (event) => {
    if (event.type === 'GLOBAL_CHAT_UPDATE') {
        const messages = event.messages || [];
        if (messages.length > lastGlobalChatCount) {
            const latest = messages[messages.length - 1];
            if (latest?.playerId !== socket.id) {
                soundManager.play('chat_receive');
            }
        }
        lastGlobalChatCount = messages.length;
        useGameStore.getState().setGlobalChatMessages(messages);
    }
});

socket.on('left_room', () => {
    const store = useGameStore.getState();
    store.setRoomId('');
    store.setGameState(null);
    sessionStorage.removeItem(SESSION_KEY);
    socket.emit('action', { type: 'GET_LOBBY_DIRECTORY' });
});

socket.on('action_blocked', (payload: ActionBlockedPayload) => {
    const message = payload?.message || 'That move is not available right now.';
    console.warn('Action blocked:', message);
    soundManager.play('click');
    if (message === 'Invalid or expired session') {
        sessionStorage.removeItem(SESSION_KEY);
        const store = useGameStore.getState();
        store.setRoomId('');
        store.setGameState(null);
        socket.emit('action', { type: 'GET_LOBBY_DIRECTORY' });
    }
    notify.actionBlocked(message);
});

socket.on('reaction', (payload) => {
    useGameStore.getState().setPlayerReaction(payload.playerId, payload.emoji);
});

socket.on('error', (err) => {
    console.error('Server issue:', err.message);
    soundManager.play('error');
    if (err?.message === 'Invalid or expired session') {
        sessionStorage.removeItem(SESSION_KEY);
    }
    notify.serverIssue(err.message);
});

socket.on('kicked', (event: { roomId?: string; message?: string }) => {
    const store = useGameStore.getState();
    store.setRoomId('');
    store.setGameState(null);
    sessionStorage.removeItem(SESSION_KEY);
    socket.emit('action', { type: 'GET_LOBBY_DIRECTORY' });
    notify.removedFromLobby(event?.message);
});

socket.on('connect_error', () => {
    useGameStore.getState().setConnectionStatus('error');
    notify.serverUnreachable();
});

socket.on('disconnect', () => {
    useGameStore.getState().setConnectionStatus('reconnecting');
    console.warn('Disconnected from server. Attempting reconnection...');
});
