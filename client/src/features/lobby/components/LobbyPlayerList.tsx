import { ActionIcon, Card, Group, Text, Stack, Paper, Tooltip } from '@mantine/core';
import { IconUserX, IconUsers } from '@tabler/icons-react';
import { PlayerIdentity } from '../../../shared/ui';
import { GameState } from '@board-game/shared';

interface LobbyPlayerListProps {
  gameState: GameState;
  socketId: string;
  isHost: boolean;
  onKickPlayer: (playerId: string, playerName: string) => void;
}

export const LobbyPlayerList = ({ gameState, socketId, isHost, onKickPlayer }: LobbyPlayerListProps) => {
  return (
    <Card p="md">
      <Group mb="sm" gap="xs">
        <IconUsers size={16} color="var(--mantine-color-indigo-filled)" />
        <Text size="sm" fw={700} tt="uppercase" c="dimmed">Players</Text>
      </Group>
      <Stack gap="xs">
        {Object.values(gameState.players).map((p, idx) => (
          <Paper
            key={p.id}
            p="xs" 
            id={`player-${idx}`}
            style={{ transition: 'background-color 0.2s ease' }}
          >
            <Group justify="space-between" align="center" wrap="nowrap">
              <PlayerIdentity 
                name={p.name}
                color={p.color}
                isHost={gameState.turnOrder[0] === p.id}
                isMe={p.id === socketId}
                isReady={p.isReady}
                size="sm"
              />
              {isHost && p.id !== socketId ? (
                <Tooltip label={`Remove ${p.name} from lobby`}>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label={`Kick ${p.name}`}
                    onClick={() => onKickPlayer(p.id, p.name)}
                  >
                    <IconUserX size={14} />
                  </ActionIcon>
                </Tooltip>
              ) : null}
            </Group>
          </Paper>
        ))}
      </Stack>
    </Card>
  );
};
