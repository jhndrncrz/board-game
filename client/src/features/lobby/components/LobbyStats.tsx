import { Table, Group, Badge, Text, Stack, Card, Title, ScrollArea, Box, ThemeIcon, Grid, RingProgress } from '@mantine/core';
import { motion } from 'framer-motion';
import { IconHistory, IconTrophy, IconChartBar, IconCalendar, IconUsers, IconAlertCircle } from '@tabler/icons-react';
import { useGameStore } from '../../../store';
import { useEffect } from 'react';
import { StatePanel } from '../../../shared/ui';

export const LobbyStats = () => {
  const { gameHistory, gameHistoryLoaded, dispatchAction } = useGameStore();

  useEffect(() => {
    // Refresh history when the component mounts if not already loaded or just to be fresh
    dispatchAction({ type: 'GET_GAME_HISTORY' });
  }, []);

  if (!gameHistoryLoaded) {
    return (
      <Card p="xl" radius="lg">
        <StatePanel
          compact
          variant="loading"
          title="Loading Global Archives"
          message="Retrieving historical data from the global registry..."
          icon={<IconHistory size={16} />}
        />
      </Card>
    );
  }

  if (gameHistory.length === 0) {
    return (
      <Card p="xl" radius="lg">
        <StatePanel
          compact
          variant="empty"
          title="Archive is Empty"
          message="No completed matches have been recorded yet. Start a game to begin the history."
          icon={<IconHistory size={16} />}
        />
      </Card>
    );
  }

  // Calculate some fun global stats
  const totalGames = gameHistory.length;
  const globalLosses = gameHistory.filter((h: any) => h.status === 'Finished' && h.stability <= 0).length;
  const averageStability = Math.round(gameHistory.reduce((acc: number, h: any) => acc + (h.stability || 0), 0) / totalGames * 10) / 10;
  
  // Simple "Leaderboard" (Players with most AP across all history)
  const playerAPMap: Record<string, { name: string; ap: number; games: number }> = {};
  gameHistory.forEach((game: any) => {
    game.players?.forEach((p: any) => {
      if (!playerAPMap[p.player_id]) {
        playerAPMap[p.player_id] = { name: p.player_name, ap: 0, games: 0 };
      }
      playerAPMap[p.player_id].ap += p.advancement_points || 0;
      playerAPMap[p.player_id].games += 1;
    });
  });

  const leaderboard = Object.values(playerAPMap)
    .sort((a, b) => b.ap - a.ap)
    .slice(0, 5);

  return (
    <Stack gap="lg">
      <Grid gutter="md">
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card 
            p="md" radius="lg" withBorder
            style={{ 
              background: 'light-dark(rgba(255,255,255,0.7), rgba(30, 41, 59, 0.45))',
              borderColor: 'light-dark(rgba(59, 130, 246, 0.15), rgba(56, 189, 248, 0.18))'
            }}
          >
            <Group justify="space-between" align="center">
              <Stack gap={2}>
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">Archive Summary</Text>
                <Title order={3}>{totalGames} Total Games</Title>
                <Text size="xs" c="dimmed">{globalLosses} Climate Catastrophes</Text>
              </Stack>
              <ThemeIcon variant="light" color="blue" size="xl" radius="md">
                <IconChartBar size={24} />
              </ThemeIcon>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card 
            p="md" radius="lg" withBorder
            style={{ 
              background: 'light-dark(rgba(255,255,255,0.7), rgba(30, 41, 59, 0.45))',
              borderColor: 'light-dark(rgba(14, 116, 144, 0.15), rgba(45, 212, 191, 0.18))'
            }}
          >
            <Group justify="space-between" align="center">
              <Stack gap={2}>
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">Mean Stability</Text>
                <Title order={3}>{averageStability} / 8.0</Title>
                <Text size="xs" c="dimmed">Across all finished matches</Text>
              </Stack>
              <ThemeIcon variant="light" color="cyan" size="xl" radius="md">
                <RingProgress
                  size={44}
                  thickness={6}
                  sections={[{ value: (averageStability / 8) * 100, color: 'cyan' }]}
                />
              </ThemeIcon>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card 
            p="md" radius="lg" withBorder
            style={{ 
              background: 'light-dark(rgba(255,255,255,0.7), rgba(30, 41, 59, 0.45))',
              borderColor: 'light-dark(rgba(13, 148, 136, 0.15), rgba(20, 184, 166, 0.18))'
            }}
          >
            <Group justify="space-between" align="center">
              <Stack gap={2}>
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">Global Hall of Fame</Text>
                <Title order={3}>{leaderboard[0]?.name || 'N/A'}</Title>
                <Text size="xs" c="dimmed">All-time Advancement Leader</Text>
              </Stack>
              <ThemeIcon variant="light" color="teal" size="xl" radius="md">
                <IconTrophy size={24} />
              </ThemeIcon>
            </Group>
          </Card>
        </Grid.Col>
      </Grid>

      <Grid gutter="lg">
        <Grid.Col span={{ base: 12, lg: 7 }}>
          <PaperWithLabel label="Recent Match History" icon={<IconCalendar size={16} />}>
            <ScrollArea h={400} offsetScrollbars>
              <Table verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Match</Table.Th>
                    <Table.Th>Players</Table.Th>
                    <Table.Th>Result</Table.Th>
                    <Table.Th>Stability</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {gameHistory.map((game, idx) => (
                    <Table.Tr 
                      key={game.room_id}
                      component={motion.tr}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <Table.Td>
                        <Stack gap={0}>
                          <Text fw={600} size="sm">{game.config?.roomName || `Room ${game.room_id.slice(0, 4)}`}</Text>
                          <Text size="xs" c="dimmed">{new Date(game.end_time).toLocaleDateString()}</Text>
                        </Stack>
                      </Table.Td>
                      <Table.Td>
                        <Group gap={4}>
                          <IconUsers size={12} color="var(--mantine-color-dimmed)" />
                          <Text size="xs">{game.players?.length || 0}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>
                        {game.stability <= 0 ? (
                          <Badge color="red" variant="dot">Global Loss</Badge>
                        ) : (
                          <Badge color="green" variant="dot">Success</Badge>
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={700} c={game.stability <= 2 ? 'red' : 'inherit'}>
                          {game.stability}/8
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          </PaperWithLabel>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 5 }}>
          <PaperWithLabel label="Advancement Leaderboard" icon={<IconTrophy size={16} />}>
            <Stack gap="xs">
              {leaderboard.map((entry, idx) => (
                <Card 
                  key={entry.name} 
                  p="sm" radius="md" withBorder
                  component={motion.div}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + (idx * 0.1) }}
                  style={{
                    borderColor: idx === 0 ? 'var(--mantine-color-yellow-6)' : undefined,
                    background: idx === 0 ? 'light-dark(rgba(253, 224, 71, 0.05), rgba(250, 204, 21, 0.03))' : undefined
                  }}
                >
                  <Group justify="space-between">
                    <Group gap="md">
                      <Text fw={800} c={idx === 0 ? 'yellow.8' : 'dimmed'}>#{idx + 1}</Text>
                      <Stack gap={2}>
                        <Text fw={700}>{entry.name}</Text>
                        <Text size="xs" c="dimmed">{entry.games} games played</Text>
                      </Stack>
                    </Group>
                    <Badge size="lg" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
                      {entry.ap} AP
                    </Badge>
                  </Group>
                </Card>
              ))}
            </Stack>
            {leaderboard.length === 0 && (
              <Text size="sm" ta="center" c="dimmed" py="xl">No rankings available yet.</Text>
            )}
          </PaperWithLabel>
        </Grid.Col>
      </Grid>
    </Stack>
  );
};

const PaperWithLabel = ({ children, label, icon }: { children: React.ReactNode; label: string; icon: React.ReactNode }) => (
  <Card 
    p="md" radius="lg" withBorder
    style={{
      background: 'light-dark(rgba(255, 255, 255, 0.4), rgba(15, 23, 42, 0.3))',
      backdropFilter: 'blur(8px)'
    }}
  >
    <Group mb="md" gap="xs">
      <ThemeIcon size="sm" variant="light" color="blue">{icon}</ThemeIcon>
      <Text size="sm" fw={700} tt="uppercase" c="dimmed">{label}</Text>
    </Group>
    {children}
  </Card>
);
