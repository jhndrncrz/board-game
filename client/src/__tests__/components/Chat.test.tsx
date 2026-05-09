import { render, screen, fireEvent } from '@testing-library/react';
import { Chat } from '../../features/chat';
import { MantineProvider } from '@mantine/core';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useGameStore } from '../../store/useGameStore';

// Mock the store
vi.mock('../../store/useGameStore', () => ({
    useGameStore: vi.fn(),
}));

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <MantineProvider>
      {ui}
    </MantineProvider>
  );
};

describe('Chat Component', () => {
    const mockDispatch = vi.fn();
    const mockGameState = {
        players: { 
            'p1': { id: 'p1', name: 'Alice', color: 'blue' } 
        },
        chatMessages: [
            { id: '1', playerId: 'p1', playerName: 'Alice', text: 'Hello world', timestamp: Date.now() }
        ]
    };

    beforeEach(() => {
        vi.clearAllMocks();
        (useGameStore as any).mockReturnValue({
            gameState: mockGameState,
            socketId: 'p1',
            dispatchAction: mockDispatch
        });
    });

    it('renders existing messages', () => {
        renderWithProvider(<Chat />);
        expect(screen.getByText(/Hello world/i)).toBeInTheDocument();
        expect(screen.getByText(/Alice/i)).toBeInTheDocument();
    });

    it('handles message input and dispatch', () => {
        renderWithProvider(<Chat />);
        const input = screen.getByPlaceholderText(/Message/i);
        fireEvent.change(input, { target: { value: 'Test message' } });
        
        // Find send button (IconButton with IconSend)
        const sendBtn = screen.getByRole('button');
        fireEvent.click(sendBtn);

        expect(mockDispatch).toHaveBeenCalledWith({
            type: 'SEND_CHAT',
            text: 'Test message'
        });
    });

    it('clears input after sending', () => {
        renderWithProvider(<Chat />);
        const input = screen.getByPlaceholderText(/Message/i) as HTMLInputElement;
        fireEvent.change(input, { target: { value: 'Goodbye' } });
        fireEvent.click(screen.getByRole('button'));
        expect(input.value).toBe('');
    });
});
