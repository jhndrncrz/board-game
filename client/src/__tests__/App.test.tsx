import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import { useGameStore } from '../store';

vi.mock('../socket', () => ({
  socket: {
    on: vi.fn(),
    emit: vi.fn(),
    id: 'test-socket',
  },
}));

// Mock SoundManager to avoid issues with Audio
vi.mock('../utils/SoundManager', () => ({
    soundManager: {
        play: vi.fn(),
        toggleMute: vi.fn(),
        setVolume: vi.fn(),
        getVolume: vi.fn().mockReturnValue(0.5),
        isMuted: vi.fn().mockReturnValue(false),
        playMusic: vi.fn(),
        stopMusic: vi.fn(),
    }
}));

describe('App Smoke Test', () => {
  beforeEach(() => {
    localStorage.setItem('antigravity_profile', JSON.stringify({ name: 'IntegrationTester' }));
    useGameStore.setState({
      gameState: null,
      gameHistory: [],
      gameHistoryLoaded: false,
      globalLobby: {
        rooms: [],
        chatMessages: [],
      },
      roomId: '',
      connectionStatus: 'reconnecting',
    });
  });

  it('renders without crashing and shows the main menu or lobby join', async () => {
    render(
      <MantineProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </MantineProvider>
    );
    
    expect(await screen.findByRole('button', { name: /Play Game/i }, { timeout: 12000 })).toBeDefined();
    expect(await screen.findByRole('button', { name: /Join Room/i }, { timeout: 12000 })).toBeDefined();
  }, 15000);

  it('navigates to the lobby from Join Room modal with a game code', async () => {
    render(
      <MantineProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </MantineProvider>
    );

    fireEvent.click(await screen.findByRole('button', { name: /Join Room/i }, { timeout: 12000 }));

    const roomCodeInput = await screen.findByPlaceholderText(/Enter the game code/i);
    fireEvent.change(roomCodeInput, { target: { value: 'ROOM42' } });

    const joinButtons = screen.getAllByRole('button', { name: /^Join Room$/i });
    fireEvent.click(joinButtons[joinButtons.length - 1]);

    expect(await screen.findByRole('heading', { name: /Global Lobby/i })).toBeDefined();
    expect(screen.getByDisplayValue('ROOM42')).toBeDefined();
  }, 15000);

  it('opens global lobby when Play Game is clicked', async () => {
    render(
      <MantineProvider>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </MantineProvider>
    );

    fireEvent.click(await screen.findByRole('button', { name: /Play Game/i }, { timeout: 12000 }));

    expect(await screen.findByRole('heading', { name: /Global Lobby/i }, { timeout: 12000 })).toBeDefined();
  }, 15000);

  it('returns to main menu from create lobby view', async () => {
    render(
      <MantineProvider>
        <MemoryRouter initialEntries={['/lobby/create']}>
          <App />
        </MemoryRouter>
      </MantineProvider>
    );

    expect(await screen.findByRole('heading', { name: /Create Room/i }, { timeout: 12000 })).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Back to Menu/i }));

    expect(await screen.findByRole('button', { name: /Play Game/i }, { timeout: 12000 })).toBeDefined();
  }, 15000);
});
