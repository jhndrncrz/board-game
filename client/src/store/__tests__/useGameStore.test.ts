import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGameStore } from '../useGameStore';
import { soundManager } from '../../utils/SoundManager';

// Mock SoundManager
vi.mock('../../utils/SoundManager', () => ({
    soundManager: {
        play: vi.fn(),
    }
}));

// Mock socket
vi.mock('../../socket', () => ({
    socket: {
        on: vi.fn(),
        emit: vi.fn(),
    }
}));

describe('useGameStore', () => {
    beforeEach(() => {
        useGameStore.setState({
            gameState: null,
            playerName: '',
            roomId: '',
            socketId: ''
        }); // Preserves functions by default
        vi.clearAllMocks();
    });

    it('sets player details correctly', () => {
        useGameStore.getState().setPlayerDetails('Alice', 'room123');
        expect(useGameStore.getState().playerName).toBe('Alice');
        expect(useGameStore.getState().roomId).toBe('room123');
    });

    it('triggers world_event sound on state change', () => {
        const prevState = { currentWorldEvent: { name: 'None' }, milestones: {} } as any;
        const nextState = { currentWorldEvent: { name: 'Heatwave' }, milestones: {} } as any;
        
        useGameStore.setState({ gameState: prevState });
        useGameStore.getState().setGameState(nextState);
        
        expect(soundManager.play).toHaveBeenCalledWith('world_event');
    });

    it('triggers victory sound when game finishes', () => {
        const prevState = { status: GAME_STATUS.PLAYING, milestones: {} } as any;
        const nextState = { status: GAME_STATUS.FINISHED, milestones: {} } as any;
        
        useGameStore.setState({ gameState: prevState });
        useGameStore.getState().setGameState(nextState);
        
        expect(soundManager.play).toHaveBeenCalledWith('victory');
    });

    it('triggers milestone sound when a new milestone is completed', () => {
        const prevState = { milestones: { m1: { completed: false } } } as any;
        const nextState = { milestones: { m1: { completed: true } } } as any;
        
        useGameStore.setState({ gameState: prevState });
        useGameStore.getState().setGameState(nextState);
        
        expect(soundManager.play).toHaveBeenCalledWith('milestone');
    });
});
