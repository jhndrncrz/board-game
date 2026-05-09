import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { Card, Stack, Group, Text, Badge, Divider, Box } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';

import React from 'react';

interface HistorySessionCardProps {
  game: {
    room_id: string;
    start_time: number;
    end_time: number;
    status: string;
    stability: number;
    round_number: number;
    players: any[];
  };
}

export const HistorySessionCard = ({ game }: HistorySessionCardProps) => {
  return (
    <Card p="lg">
      <Stack gap="sm">
        <Group justify="space-between">
          <Stack gap={2}>
            <Text size="xs" c="dimmed" fw={700} tt="uppercase">Game Session: {game.room_id}</Text>
            <Group gap="xs">
              <IconCalendar size={14} color="gray" />
              <Text size="sm">{new Date(game.start_time).toLocaleDateString()} {new Date(game.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </Group>
          </Stack>
          <Badge size="lg" variant="dot" color={game.stability > 0 ? 'green' : 'red'}>
            {game.stability > 0 ? 'Resilient' : 'Collapsed'}
          </Badge>
        </Group>

        <Group gap="xl">
          <Stack gap={0}>
            <Text size="xs" c="dimmed">Stability</Text>
            <Text fw={700}>{game.stability}/8</Text>
          </Stack>
          <Stack gap={0}>
            <Text size="xs" c="dimmed">Rounds</Text>
            <Text fw={700}>{game.round_number}</Text>
          </Stack>
          <Stack gap={0}>
            <Text size="xs" c="dimmed">Status</Text>
            <Text fw={700} c={game.status === GAME_STATUS.FINISHED ? 'indigo' : 'gray'}>{game.status}</Text>
          </Stack>
        </Group>

        <Divider variant="dashed" />

        <Box>
          <Text size="xs" c="dimmed" fw={700} tt="uppercase" mb={4}>Leaderboard</Text>
          <Group gap="xs">
            {game.players.sort((a: any, b: any) => b.advancement_points - a.advancement_points).map((p: any, j: number) => (
              <Card key={j} py={4} px={8} radius="sm">
                 <Group gap="xs">
                   <Text size="sm" fw={700}>{j + 1}. {p.player_name}</Text>
                   <Badge size="xs" color="indigo" variant="outline">{p.advancement_points} AP</Badge>
                 </Group>
              </Card>
            ))}
          </Group>
        </Box>
      </Stack>
    </Card>
  );
};
