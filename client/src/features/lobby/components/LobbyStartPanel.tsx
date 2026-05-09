import { Button, Card, Text } from '@mantine/core';
import { soundManager } from '../../../utils';

interface LobbyStartPanelProps {
  isHost: boolean;
  playerCount: number;
  allReady: boolean;
  waitingCount: number;
  readyCount: number;
  onStartGame: () => void;
}

export function LobbyStartPanel({
  isHost,
  playerCount,
  allReady,
  waitingCount,
  readyCount,
  onStartGame,
}: LobbyStartPanelProps) {
  if (isHost) {
    return (
      <Button
        id="btn-start-game"
        onClick={() => {
          soundManager.play('click');
          onStartGame();
        }}
        fullWidth
        size="lg"
        variant="gradient"
        gradient={{ from: 'teal', to: 'lime', deg: 135 }}
        disabled={playerCount < 2 || !allReady}
        style={{ transition: 'all 0.2s ease' }}
      >
        {!allReady
          ? `Waiting for ${waitingCount} player${waitingCount === 1 ? '' : 's'} to ready up`
          : playerCount < 2
            ? 'Waiting for players...'
            : `Launch Game (${playerCount} players)`}
      </Button>
    );
  }

  return (
    <Card p="md" ta="center">
      <Text c="dimmed" size="sm">
        {waitingCount > 0
          ? `Waiting for host to start the game... (${readyCount}/${playerCount} players ready)`
          : 'All players are ready. Waiting for host to start the game...'}
      </Text>
    </Card>
  );
}
