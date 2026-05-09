import { Paper, Stack, Group, Badge, Text, Divider, Box, rem, ActionIcon, Tooltip } from '@mantine/core';
import { IconLock, IconTrash } from '@tabler/icons-react';
import { Card as CardType } from '@board-game/shared';
import { MouseEvent } from 'react';
import { ResourceBadge } from './ResourceBadge';
import { motion } from 'framer-motion';
import { renderResourceText } from '../helpers/renderResourceText';

interface GameCardProps {
  card: CardType;
  playable: boolean;
  onClick?: () => void;
    onDiscard?: () => void;
    canDiscard?: boolean;
    onContextMenu?: (event: MouseEvent) => void;
  idx?: number;
  disableAnimation?: boolean;
  uiDensity?: 'compact' | 'comfortable';
  showShortcuts?: boolean;
}

export const GameCard = ({ 
    card, playable, onClick, onDiscard, canDiscard = false, 
    onContextMenu, idx = 0, disableAnimation,
    uiDensity = 'comfortable', showShortcuts = true
}: GameCardProps) => {
  const isCompact = uiDensity === 'compact';

  return (
    <motion.div
        layout
        initial={disableAnimation ? {} : { y: 200, opacity: 0, scale: 0.5, rotate: (idx - 2) * 5 }}
        animate={disableAnimation ? {} : { y: 0, opacity: 1, scale: 1, rotate: (idx - 2) * 2 }}
        exit={disableAnimation ? {} : { y: -100, opacity: 0, scale: 0.5 }}
        transition={disableAnimation ? { duration: 0 } : { type: 'spring', damping: 20, stiffness: 300, delay: idx * 0.05 }}
        whileHover={disableAnimation ? {} : { y: -50, scale: 1.2, rotate: 0, zIndex: 200 }}
        whileTap={disableAnimation ? {} : { scale: 0.9 }}
        onClick={onClick}
        onContextMenu={onContextMenu}
        style={{ cursor: playable ? 'pointer' : 'not-allowed', position: 'relative' }}
    >
        {canDiscard && onDiscard && (
            <Tooltip label="Discard and redraw" withArrow>
                <ActionIcon
                    size="sm"
                    color="red"
                    variant="filled"
                    onClick={(event) => {
                        event.stopPropagation();
                        onDiscard();
                    }}
                    style={{ position: 'absolute', top: -10, right: -10, zIndex: 5 }}
                    aria-label="Discard card"
                >
                    <IconTrash size={12} />
                </ActionIcon>
            </Tooltip>
        )}
        <Paper 
            p={isCompact ? 'xs' : 'sm'} 
            shadow={playable ? 'xl' : 'xs'}
            style={{ 
                width: isCompact ? rem(140) : rem(170), 
                minHeight: isCompact ? rem(200) : rem(250), 
                opacity: playable ? 1 : 0.6,
                borderTop: `${rem(isCompact ? 4 : 6)} solid ${card.alignment === 'Cooperative' ? 'var(--mantine-color-teal-filled)' : card.alignment === 'Selfish' ? 'var(--mantine-color-red-filled)' : 'var(--mantine-color-gray-filled)'}`,
                filter: playable ? 'none' : 'grayscale(0.5)',
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            <Stack gap={8} style={{ flexGrow: 1 }}>
                <Group justify="space-between" mb={2}>
                    <Badge size="xs" color="indigo" variant="filled">{card.type}</Badge>
                    {!playable && <IconLock size={12} color="gray" />}
                </Group>
                
                <Text fw={900} size="sm" lh={1.1} h={36} style={{ letterSpacing: '-0.5px' }}>
                    {card.name}
                </Text>

                <Divider />

                <Group gap={4}>
                    {card.costResources ? (
                        <>
                        {card.costResources.NaturalResource && <ResourceBadge type="NaturalResource" value={card.costResources.NaturalResource} />}
                        {card.costResources.Population && <ResourceBadge type="Population" value={card.costResources.Population} />}
                        {card.costResources.Technology && <ResourceBadge type="Technology" value={card.costResources.Technology} />}
                        </>
                    ) : (
                        <Text size="0.625rem" fw={700} c="dimmed">FREE</Text>
                    )}
                </Group>

                <Text size="xs" c="dimmed" component="div" style={{ flexGrow: 1, fontSize: '0.6875rem', lineHeight: '1.4' }}>
                    {renderResourceText(card.description)}
                </Text>

                {card.prerequisites && card.prerequisites.length > 0 && (
                    <Box>
                        <Divider mb={4} />
                        <Stack gap={2}>
                            {card.prerequisites.map(pre => (
                                <Text key={pre} size="0.5625rem" fw={500} c="dimmed" component="div">• {renderResourceText(pre)}</Text>
                            ))}
                        </Stack>
                    </Box>
                )}

                                {onContextMenu && showShortcuts ? (
                                    <Text size="0.5rem" c="dimmed" ta="right" mt={2}>
                                        Right-click for options
                                    </Text>
                                ) : null}
            </Stack>
        </Paper>
    </motion.div>
  );
};
