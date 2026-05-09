import { Card, Stack, Group, Text, Badge, Tooltip, Avatar, Box, rem, Popover } from '@mantine/core';
import { GameState } from '@board-game/shared';
import { motion, AnimatePresence } from 'framer-motion';
import { useMediaQuery } from '@mantine/hooks';
import { useGameStore } from '../../../store/useGameStore';
import { useEffect, useState } from 'react';
import { ReactionBubble } from './ReactionBubble';

interface HUDOpponentListProps {
    gameState: GameState;
    socketId: string;
}

export const HUDOpponentList = ({ gameState, socketId }: HUDOpponentListProps) => { // [SRS-UI-HUD-002]
    const opponentIds = gameState.turnOrder.filter(id => id !== socketId);
    const isMobile = useMediaQuery('(max-width: 48em)');

    const getPlayerTileCount = (playerId: string) => {
        return Object.values(gameState.board).filter(t => t.ownerId === playerId).length;
    };

    return (
        <Stack 
            gap="xs" 
            pos="absolute" 
            top={isMobile ? undefined : rem(100)} 
            right={isMobile ? rem(8) : rem(16)} 
            left={isMobile ? rem(8) : undefined}
            bottom={isMobile ? rem(84) : undefined}
            style={{
                pointerEvents: 'auto',
                zIndex: 100,
                width: isMobile ? 'auto' : rem(220),
                maxHeight: isMobile ? rem(120) : undefined,
                overflowX: isMobile ? 'auto' : 'visible',
                display: isMobile ? 'flex' : undefined,
                flexDirection: isMobile ? 'row' : undefined,
            }}
        >
            {opponentIds.map((pid, idx) => {
                const player = gameState.players[pid];
                if (!player) return null;
                const tileCount = getPlayerTileCount(pid);
                const isActive = gameState.turnOrder[gameState.currentTurnIndex] === pid;

                return (
                    <Card
                        key={pid}
                        component={motion.div}
                        initial={{ x: 50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 + idx * 0.1 }}
                        p="xs"
                        style={{ 
                            position: 'relative',
                            minWidth: isMobile ? rem(180) : undefined,
                            borderColor: isActive ? (player.color || 'var(--mantine-color-primary-filled)') : 'var(--glass-border)',
                            boxShadow: isActive ? `0 0 ${rem(10)} ${player.color || 'var(--mantine-color-primary-light-color)'}` : 'none'
                        }}
                    >
                        <ReactionBubble playerId={pid} />
                        <Stack gap={4}>
                            <Group justify="space-between" wrap="nowrap">
                                <Group gap="xs" wrap="nowrap">
                                    <Avatar src={player.avatar} size="xs" radius="xl" color={player.color}>
                                        {player.name[0]}
                                    </Avatar>
                                    <Text size="xs" fw={700} truncate lineClamp={1} style={{ maxWidth: rem(80) }}>{player.name}</Text>
                                </Group>
                                <Badge size="xs" color="indigo" variant="outline">{player.advancementPoints} AP</Badge>
                            </Group>

                            <Group gap={8}>
                                <Tooltip label="Controlled Tiles">
                                    <Badge size="xs" color="gray" variant="light">{tileCount} ⬢</Badge>
                                </Tooltip>
                                <Tooltip label="Active Policies">
                                    <Badge size="xs" color="teal" variant="light">{player.activePolicies.length} 📜</Badge>
                                </Tooltip>
                                {player.isCollapsed && <Badge size="xs" color="red">COLLAPSED</Badge>}
                            </Group>

                            {player.activePolicies.length > 0 && (
                                <Group gap={4} mt={2}>
                                    {player.activePolicies.map(p => (
                                        <Tooltip key={p.id} label={p.name}>
                                            <Box style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--mantine-color-teal-filled)' }} />
                                        </Tooltip>
                                    ))}
                                </Group>
                            )}
                        </Stack>
                    </Card>
                );
            })}
        </Stack>
    );
};
