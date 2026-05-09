import { Box, Card, Group, Stack, Title, Text, Divider, Transition } from '@mantine/core';
import { IconAlertTriangle } from '@tabler/icons-react';
import { renderResourceText } from '../helpers/renderResourceText';

interface WorldEventOverlayProps {
  mounted: boolean;
  event?: { name: string; description: string };
}

export const WorldEventOverlay = ({ mounted, event }: WorldEventOverlayProps) => {
  if (!event) return null;

  return (
    <Transition mounted={mounted} transition="pop" duration={500}>
        {(styles) => (
            <Box style={{ 
                ...styles, 
                position: 'absolute', 
                top: '18%', 
                left: '50%', 
                transform: 'translate(-50%, -50%)', 
                width: 'min(31.25rem, calc(100vw - 1rem))',
                zIndex: 2000 
            }}>
                <Card p="xl" variant="filled" color="red">
                    <Group align="center" mb="md">
                        <IconAlertTriangle color="white" size={32} />
                        <Stack gap={0}>
                            <Text size="xs" c="white" fw={900} tt="uppercase">External Shock Detected</Text>
                            <Title order={3} c="white" style={{ fontSize: '1.5rem', fontWeight: 900 }}>{event.name}</Title>
                        </Stack>
                    </Group>
                    <Divider mb="md" color="white" opacity={0.3} />
                    <Text size="xs" c="rgba(255,255,255,0.85)" mb="xs" tt="uppercase" fw={700}>
                        Round-End World Event
                    </Text>
                    <Text size="sm" c="white" lh="1.6" component="div">{renderResourceText(event.description)}</Text>
                </Card>
            </Box>
        )}
    </Transition>
  );
};
