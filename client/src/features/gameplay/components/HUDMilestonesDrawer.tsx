import { Card, Stack, Group, Text, Box, Transition, Title, rem } from '@mantine/core';
import { IconTrophy, IconFlag } from '@tabler/icons-react';
import { SDGMilestone } from '@board-game/shared';

interface HUDMilestonesDrawerProps {
  mounted: boolean;
  milestones: Record<string, SDGMilestone>;
  requiredCount: number;
}

export const HUDMilestonesDrawer = ({ mounted, milestones, requiredCount }: HUDMilestonesDrawerProps) => {
  return (
    <Transition mounted={mounted} transition="slide-left" duration={400}>
        {(styles) => (
            <Card shadow="xl" p="md" radius="md" withBorder style={{ 
                ...styles, 
                position: 'absolute', 
                right: '0.5rem', 
                top: '120px', 
                width: 'min(320px, calc(100vw - 1rem))', 
                pointerEvents: 'auto',
            }}>
                <Title order={6} size="xs" tt="uppercase" mb={4}>Goal: {requiredCount} Milestones</Title>
                <Stack gap="xs" mt="md">
                    {Object.values(milestones).map((m) => (
                        <Box key={m.id} style={{ opacity: m.completed ? 1 : 0.6 }}>
                            <Group gap="xs" wrap="nowrap">
                                {m.completed ? <IconTrophy size={16} color="gold" /> : <IconFlag size={16} />}
                                <Text size="xs" fw={m.completed ? 700 : 400}>{m.name}</Text>
                            </Group>
                            <Text size="10px" c="dimmed" ml={24}>{m.description}</Text>
                        </Box>
                    ))}
                </Stack>
            </Card>
        )}
    </Transition>
  );
};
