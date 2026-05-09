import { Group, Card, Text, Badge, Button, Stack } from '@mantine/core';
import { GameState } from '@board-game/shared';
import { getPhaseLabel, getTurnBadgeLabel, TURN_FLOW_ACTION_LABELS } from '../../../utils/turnFlowText';

interface HUDTopBarProps {
  gameState: GameState;
  socketId: string;
  isMyTurn: boolean;
  onPassPhase: () => void;
}

export const HUDTopBar = ({ gameState, socketId, isMyTurn, onPassPhase }: HUDTopBarProps) => {
  const me = gameState.players[socketId];
  const activePlayer = gameState.players[gameState.turnOrder[gameState.currentTurnIndex]];

  return (
    <Group justify="space-between" align="flex-start">
      <Card shadow="sm" p="xs" radius="md" withBorder>
        <Group h={30}>
          <Text fw={700} c={me.color}>{me.name}</Text>
          {me.isCollapsed && <Badge color="red" variant="filled">COLLAPSED</Badge>}
          <Badge color={isMyTurn ? 'green' : 'gray'}>
            {getTurnBadgeLabel(isMyTurn, gameState.phase)}
          </Badge>
        </Group>
      </Card>

      <Stack align="center" gap={4}>
        {/* Progress bar and stability which were in HUD.tsx */}
      </Stack>

      <Card shadow="sm" p="xs" radius="md" withBorder>
        <Stack gap={4}>
          {isMyTurn && !me.isCollapsed && (
            <Button onClick={onPassPhase} color="blue" size="xs" fullWidth>
              {TURN_FLOW_ACTION_LABELS.advancePhase} ({getPhaseLabel(gameState.phase)})
            </Button>
          )}
          <Text size="xs" c="dimmed" ta="right">
            Round {gameState.roundNumber} • {activePlayer?.name}
          </Text>
        </Stack>
      </Card>
    </Group>
  );
};
