import { Group, Stack, Text, Title } from '@mantine/core';
import React from 'react';

interface ResultStatsGridProps {
  finalStability: number;
  totalAP: number;
  milestonesCompleted: number;
}

export const ResultStatsGrid = ({ finalStability, totalAP, milestonesCompleted }: ResultStatsGridProps) => {
  return (
    <Group justify="space-around" grow>
      <Stack align="center" gap={0}>
        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>Global Stability</Text>
        <Title order={2} c={finalStability > 0 ? 'green' : 'red'}>{finalStability}/8</Title>
      </Stack>
      <Stack align="center" gap={0}>
        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>Advancement Points</Text>
        <Title order={2}>{totalAP}</Title>
      </Stack>
      <Stack align="center" gap={0}>
        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>Milestones Met</Text>
        <Title order={2}>{milestonesCompleted}</Title>
      </Stack>
    </Group>
  );
};
