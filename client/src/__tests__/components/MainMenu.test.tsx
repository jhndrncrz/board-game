import { render, screen, fireEvent } from '@testing-library/react';
import { MainMenu } from '../../features/menu';
import { MantineProvider } from '@mantine/core';
import { describe, it, expect, vi } from 'vitest';

const renderWithProvider = (ui: React.ReactElement) => {
  return render(
    <MantineProvider>
      {ui}
    </MantineProvider>
  );
};

describe('MainMenu Component', () => {
    it('renders the game title', () => {
    renderWithProvider(<MainMenu onPlayGame={() => {}} onCreateRoom={() => {}} onJoinRoom={() => {}} />);
        expect(screen.getByText(/ANTIGRAVITY/i)).toBeInTheDocument();
    });

  it('calls onPlayGame when Play Game button is clicked', () => {
    const onPlayGameMock = vi.fn();
    renderWithProvider(<MainMenu onPlayGame={onPlayGameMock} onCreateRoom={() => {}} onJoinRoom={() => {}} />);
    const playBtn = screen.getByRole('button', { name: /Play Game/i });
    fireEvent.click(playBtn);
    expect(onPlayGameMock).toHaveBeenCalled();
    });

  it('opens join modal when Join Room button is clicked', async () => {
    renderWithProvider(<MainMenu onPlayGame={() => {}} onCreateRoom={() => {}} onJoinRoom={() => {}} />);
    const joinBtn = screen.getByRole('button', { name: /Join Room/i });
        fireEvent.click(joinBtn);
    expect(await screen.findByPlaceholderText(/Enter the game code/i)).toBeInTheDocument();
    });

    it('shows settings modal when icon is clicked', () => {
    renderWithProvider(<MainMenu onPlayGame={() => {}} onCreateRoom={() => {}} onJoinRoom={() => {}} />);
      const settingsBtn = screen.getByRole('button', { name: /Open settings/i });
      fireEvent.click(settingsBtn);
      expect(document.body.getAttribute('data-scroll-locked')).toBe('1');
    });
});
