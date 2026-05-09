import { Box, Card, Group, Text, Transition, Button, rem } from '@mantine/core';
import { IconMail, IconCheck, IconX } from '@tabler/icons-react';
import { GameRequest, Player } from '@board-game/shared';
import { useMediaQuery } from '@mantine/hooks';
import React from 'react';

interface NotificationSystemProps {
  pendingRequests: GameRequest[];
  players: Record<string, Player>;
  onRespond: (requestId: string, accept: boolean) => void;
}

export const NotificationSystem = ({ pendingRequests, players, onRespond }: NotificationSystemProps) => {
    const isMobile = useMediaQuery('(max-width: 48em)');

    const getRequestCopy = (type: GameRequest['type']) => {
        if (type === 'Trade') return 'Wants to swap resources.';
        if (type === 'Aid') return 'Requests aid support.';
        if (type === 'Migration') return 'Requests migration handling.';
        if (type === 'BlackMarket') return 'World event prompt: resolve black market choice.';
        if (type === 'Grassroots') return 'World event prompt: decide on grassroots mobilization.';
        if (type === 'Vote') return 'A table vote is pending your response.';
        if (type === 'Contribute') return 'Contribution requested for a shared global effect.';
        if (type === 'Loan') return 'Loan agreement request pending your response.';
        if (type === 'Gift') return 'Gift transfer request pending your response.';
        return 'A collaborative or event action needs your response.';
    };

  return (
        <Box
            pos="absolute"
            left={isMobile ? '0.5rem' : '1rem'}
            top={isMobile ? undefined : rem(120)}
            bottom={isMobile ? 'max(5.5rem, env(safe-area-inset-bottom))' : undefined}
            right={isMobile ? '0.5rem' : undefined}
            style={{ pointerEvents: 'none' }}
        >
        {pendingRequests.map((req) => (
            <Transition key={req.id} mounted transition="slide-right" duration={400}>
                {(styles) => (
                    <Card p="sm" mb="xs" style={{ 
                        ...styles, 
                        pointerEvents: 'auto',
                        borderColor: 'var(--mantine-color-blue-filled)',
                        width: isMobile ? 'min(100%, calc(100vw - 1rem))' : rem(280),
                    }}>
                        <Group justify="space-between" mb={4}>
                            <Group gap={4}>
                                <IconMail size={16} color="var(--mantine-color-blue-filled)" />
                                <Text size="xs" fw={700}>{req.type} Request</Text>
                            </Group>
                            <Text size="0.625rem" c="dimmed">From: {players[req.fromPlayerId]?.name}</Text>
                        </Group>
                        <Text size="0.6875rem" mb="sm">
                            {getRequestCopy(req.type)}
                        </Text>
                        <Group grow gap={4}>
                            <Button size={isMobile ? 'xs' : 'compact-xs'} color="green" variant="light" leftSection={<IconCheck size={12}/>} onClick={() => onRespond(req.id, true)}>Accept</Button>
                            <Button size={isMobile ? 'xs' : 'compact-xs'} color="red" variant="light" leftSection={<IconX size={12}/>} onClick={() => onRespond(req.id, false)}>Decline</Button>
                        </Group>
                    </Card>
                )}
            </Transition>
        ))}
    </Box>
  );
};
