import { Badge, Divider, Group, Paper, rem, Stack, Text, Title } from '@mantine/core';

interface BoardTileTooltipProps {
  hoveredTile: string | null;
  lastMouse: { x: number; y: number };
  gameState: any;
}

export function BoardTileTooltip({ hoveredTile, lastMouse, gameState }: BoardTileTooltipProps) {
  if (!hoveredTile || !gameState?.board?.[hoveredTile]) {
    return null;
  }

  const tile = gameState.board[hoveredTile];
  const owner = tile.ownerId ? gameState.players[tile.ownerId] : null;

  return (
    <Paper
      className="glass-panel"
      style={{
        position: 'fixed',
        left: lastMouse.x + 20,
        top: lastMouse.y + 20,
        padding: 'var(--mantine-spacing-sm)',
        pointerEvents: 'none',
        zIndex: 2000,
        width: rem(220),
        background: 'var(--glass-bg)',
        border: `${rem(1)} solid var(--glass-border)`,
        boxShadow: 'var(--glass-shadow)',
      }}
    >
      <Stack gap={4}>
        <Group justify="space-between">
          <Text size="xs" fw={900} tt="uppercase" c="dimmed">Sector {hoveredTile}</Text>
          {tile.isHome && <Badge color="yellow" size="xs">HOME</Badge>}
        </Group>
        <Title order={5} c={owner ? owner.color : 'var(--mantine-color-text)'}>
          {owner ? owner.name : 'Unclaimed Territory'}
        </Title>
        <Divider opacity={0.1} my={4} />
        {tile.resourcePrefix ? (
          <Group gap="xs" align="center">
            <Text size="sm" fw={700}>Produces:</Text>
            <Badge size="sm" color="indigo" variant="light">{tile.resourcePrefix}</Badge>
          </Group>
        ) : (
          <Text size="xs" fs="italic" c="dimmed">Barren Wasteland</Text>
        )}

        {owner ? (
          <Stack gap={2} mt={4}>
            <Text size="xs" c="dimmed">Owner AP: {owner.advancementPoints}</Text>
            <Text size="xs" c="dimmed">
              Res N:{owner.resources.natural} P:{owner.resources.population} T:{owner.resources.technology}
            </Text>
          </Stack>
        ) : null}

        <Divider opacity={0.08} my={4} />
        <Text size="0.625rem" c="dimmed" ta="right">Right-click for actions and full details</Text>
      </Stack>
    </Paper>
  );
}
