import { Table, Group, Badge, Text, Box } from '@mantine/core';
import { IconHome, IconChartBar } from '@tabler/icons-react';
import { Player } from '@board-game/shared';
import React from 'react';

interface ResultLeaderboardProps {
  playerStats: Record<string, {
    ap: number;
    tiles: number;
    resources: number;
  }>;
  players: Record<string, Player>;
}

export const ResultLeaderboard = ({ playerStats, players }: ResultLeaderboardProps) => {
  return (
    <Box style={{ width: '100%', overflowX: 'auto' }}>
      <Table verticalSpacing="sm" miw={540}>
        <thead>
          <tr>
            <th style={{ color: 'var(--mantine-color-dimmed)' }}>Nation</th>
            <th style={{ color: 'var(--mantine-color-dimmed)' }}>Advancement</th>
            <th style={{ color: 'var(--mantine-color-dimmed)' }}>Territory</th>
            <th style={{ color: 'var(--mantine-color-dimmed)' }}>Resources</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(playerStats).map(([pid, stats]: [string, any]) => (
            <tr key={pid}>
              <td style={{ fontWeight: 700, color: 'var(--mantine-color-text)' }}>{players[pid]?.name || `Nation ${pid.substring(0, 4)}`}</td>
              <td><Badge color="blue" variant="filled">{stats.ap} AP</Badge></td>
              <td><Group gap="xs"><IconHome size={14} />{stats.tiles} Tiles</Group></td>
              <td><Group gap="xs"><IconChartBar size={14} />{stats.resources} Total</Group></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Box>
  );
};
