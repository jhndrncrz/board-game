import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import type { Card, Tile, Player, DelayedEffect } from '@board-game/shared';
import { Badge, Box, Button, Divider, Group, Kbd, Modal, Paper, Select, Stack, Text, Title } from '@mantine/core';
import { useHotkeys } from '@mantine/hooks';
import { useGameStore } from '../../../store';
import { AnimatePresence } from 'framer-motion';
import { useMemo, useState } from 'react';
import { GameCard, InGameContextMenu, ResourceBadge, renderResourceText } from '../../../shared/ui';
import { HUDTradeComposer } from './HUDTradeComposer';
import { soundManager, profileManager } from '../../../utils';

const PLAYER_TARGET_CARD_IDS = new Set(['qx_influx', 'qx_hotline', 'qx_protest']);
const TILE_TARGET_CARD_IDS = new Set(['a_annex', 'a_border_push', 'a_conflict', 'a_border_fort', 'ax_repair', 'ax_nationalize', 'ax_audit', 'qx_inspection']);

const TARGET_PLAYER_HINT = /(partner|target has|target owns|willing partner|nation weighs|someone targeted|partner at risk|partner natres|partner gains tech|partner owes you)/i;
const TARGET_TILE_HINT = /(neutral tile|enemy tile|target owns tile|event removed tile this round|\btile\b)/i;

const resolveBaseCardId = (id: string): string => {
    if (PLAYER_TARGET_CARD_IDS.has(id) || TILE_TARGET_CARD_IDS.has(id)) {
        return id;
    }

    const allKnownIds = [...PLAYER_TARGET_CARD_IDS, ...TILE_TARGET_CARD_IDS]
        .sort((a, b) => b.length - a.length);

    for (const candidate of allKnownIds) {
        if (id.startsWith(`${candidate}_`)) {
            return candidate;
        }
    }

    return id;
};

export const Hand = () => { // [SRS-UI-VIEW-001]
    const { gameState, socketId, dispatchAction } = useGameStore();
    const [discardTarget, setDiscardTarget] = useState<{ id: string; name: string } | null>(null);
    const [cardContextMenu, setCardContextMenu] = useState<{ x: number; y: number; card: any } | null>(null);
    const [inspectedCard, setInspectedCard] = useState<{ card: any; fullScreen: boolean } | null>(null);
    const [targetingCard, setTargetingCard] = useState<{
        card: any;
        needsPlayer: boolean;
        needsTile: boolean;
        needsTradeOffer: boolean;
        targetPlayerId: string;
        targetTileId: string;
    } | null>(null);

    if (!gameState || gameState.status !== GAME_STATUS.PLAYING) return null;

    const me = gameState.players[socketId];
    if (!me || me.isCollapsed) return null;

    const isMyTurn = gameState.turnOrder[gameState.currentTurnIndex] === socketId;

    const inferTargetRequirements = (card: any) => {
        const baseCardId = resolveBaseCardId(card.id);
        const prerequisiteBlob = Array.isArray(card.prerequisites)
            ? card.prerequisites.join(' ').toLowerCase()
            : '';

        const needsPlayer = PLAYER_TARGET_CARD_IDS.has(baseCardId) || TARGET_PLAYER_HINT.test(prerequisiteBlob);
        const needsTile = TILE_TARGET_CARD_IDS.has(baseCardId) || TARGET_TILE_HINT.test(prerequisiteBlob);
        const needsTradeOffer = ['ax_exchange', 'ax_emergency_transfer', 'ax_trade_mission', 'a_trade_caravan', 'ax_debt_forgive'].includes(baseCardId);

        return { needsPlayer: needsPlayer || needsTradeOffer, needsTile, needsTradeOffer, prerequisiteBlob };
    };

    const getTileOptionsForCard = (card: Card, selectedTargetPlayerId: string) => {
        const { prerequisiteBlob } = inferTargetRequirements(card);
        const allTiles = Object.values(gameState.board || {}) as Tile[];

        let filteredTiles = allTiles;

        if (prerequisiteBlob.includes('event removed tile this round')) {
            const recentLossTileIds = new Set(
                (gameState.delayedEffects || [])
                    .filter((effect: DelayedEffect) => effect.type === 'RecentTileLoss')
                    .map((effect: DelayedEffect) => effect.payload?.tileId)
                    .filter(Boolean),
            );
            filteredTiles = allTiles.filter((tile) => recentLossTileIds.has(tile.id));
        } else if (prerequisiteBlob.includes('neutral tile')) {
            filteredTiles = allTiles.filter((tile) => !tile.ownerId);
        } else if (prerequisiteBlob.includes('enemy tile')) {
            filteredTiles = allTiles.filter((tile) => tile.ownerId && tile.ownerId !== socketId);
        } else if (prerequisiteBlob.includes('target owns tile') && selectedTargetPlayerId) {
            filteredTiles = allTiles.filter((tile) => tile.ownerId === selectedTargetPlayerId);
        }

        return filteredTiles.map((tile) => ({
            value: tile.id,
            label: `${tile.id} • ${tile.ownerId ? gameState.players[tile.ownerId]?.name ?? 'Owned' : 'Unclaimed'} • ${tile.resourcePrefix ?? 'Barren'}`,
        }));
    };

    const handlePlayCard = (cardId: string, targetPlayerId?: string, targetTileId?: string) => {
        soundManager.play('click');
        dispatchAction({ type: 'PLAY_CARD', cardId, targetPlayerId, targetTileId });
    };

    const beginPlayCard = (card: Card) => {
        if (!checkPlayable(card)) {
            return;
        }

        const requirements = inferTargetRequirements(card);
        if (!requirements.needsPlayer && !requirements.needsTile) {
            handlePlayCard(card.id);
            return;
        }

        const opponentOptions = Object.values(gameState.players)
            .filter((player: Player) => player.id !== socketId)
            .map((player: Player) => player.id);

        const defaultTargetPlayerId = requirements.needsPlayer ? (opponentOptions[0] ?? '') : '';
        const defaultTileOptions = requirements.needsTile ? getTileOptionsForCard(card, defaultTargetPlayerId) : [];
        const defaultTargetTileId = requirements.needsTile ? (defaultTileOptions[0]?.value ?? '') : '';

        setTargetingCard({
            card,
            needsPlayer: requirements.needsPlayer,
            needsTile: requirements.needsTile,
            needsTradeOffer: requirements.needsTradeOffer,
            targetPlayerId: defaultTargetPlayerId,
            targetTileId: defaultTargetTileId,
        });
    };

    const handleDiscardCard = (cardId: string) => {
        soundManager.play('click');
        dispatchAction({ type: 'DISCARD_CARD', cardId });
        setDiscardTarget(null);
    };

    const openCardInspector = (card: any, fullScreen: boolean = false) => {
        setInspectedCard({ card, fullScreen });
    };

    const canDiscard = isMyTurn && gameState.phase === TURN_PHASE.MAIN_ACTION && !me.hasPlayedMainActionThisTurn;

    const targetPlayerOptions = useMemo(() => {
        return Object.values(gameState.players)
            .filter((player: any) => player.id !== socketId)
            .map((player: any) => ({ value: player.id, label: player.name }));
    }, [gameState.players, socketId]);

    const targetTileOptions = useMemo(() => {
        if (!targetingCard?.needsTile) {
            return [];
        }

        return getTileOptionsForCard(targetingCard.card, targetingCard.targetPlayerId);
    }, [targetingCard, gameState.board, gameState.delayedEffects]);

    const runPlayFromCardMenu = () => {
        if (!cardContextMenu || !checkPlayable(cardContextMenu.card)) {
            return;
        }
        beginPlayCard(cardContextMenu.card);
        setCardContextMenu(null);
    };

    const runInspectFromCardMenu = (fullScreen: boolean) => {
        if (!cardContextMenu) {
            return;
        }
        openCardInspector(cardContextMenu.card, fullScreen);
        setCardContextMenu(null);
    };

    const runDiscardFromCardMenu = () => {
        if (!cardContextMenu || !canDiscard) {
            return;
        }
        setDiscardTarget({ id: cardContextMenu.card.id, name: cardContextMenu.card.name });
        setCardContextMenu(null);
    };

    const runConfirmTargetedPlay = () => {
        if (!targetingCard) {
            return;
        }

        const hasPlayerTarget = !targetingCard.needsPlayer || !!targetingCard.targetPlayerId;
        const hasTileTarget = !targetingCard.needsTile || !!targetingCard.targetTileId;
        if (!hasPlayerTarget || !hasTileTarget) {
            return;
        }

        handlePlayCard(
            targetingCard.card.id,
            targetingCard.needsPlayer ? targetingCard.targetPlayerId : undefined,
            targetingCard.needsTile ? targetingCard.targetTileId : undefined,
        );
        setTargetingCard(null);
    };

    useHotkeys([
        ['Escape', (event) => {
            if (targetingCard) {
                event.preventDefault();
                setTargetingCard(null);
                return;
            }

            if (cardContextMenu) {
                event.preventDefault();
                setCardContextMenu(null);
            }
        }],
        ['Enter', (event) => {
            if (targetingCard) {
                event.preventDefault();
                runConfirmTargetedPlay();
                return;
            }

            if (cardContextMenu) {
                event.preventDefault();
                runPlayFromCardMenu();
            }
        }],
        ['i', (event) => {
            if (!cardContextMenu || targetingCard) {
                return;
            }
            event.preventDefault();
            runInspectFromCardMenu(false);
        }],
        ['f', (event) => {
            if (!cardContextMenu || targetingCard) {
                return;
            }
            event.preventDefault();
            runInspectFromCardMenu(true);
        }],
        ['Delete', (event) => {
            if (!cardContextMenu || targetingCard) {
                return;
            }
            event.preventDefault();
            runDiscardFromCardMenu();
        }],
        ['Backspace', (event) => {
            if (!cardContextMenu || targetingCard) {
                return;
            }
            event.preventDefault();
            runDiscardFromCardMenu();
        }],
    ]);

    const checkPlayable = (card: any) => { // [SRS-UI-VIEW-001]
        if (!isMyTurn && card.type !== 'Quick') return false;
        if (gameState.phase === TURN_PHASE.MAIN_ACTION && card.type === 'Quick') return false;
        if (gameState.phase === TURN_PHASE.QUICK_WINDOW && card.type !== 'Quick') return false;
        if (gameState.phase === TURN_PHASE.MAIN_ACTION && me.hasPlayedMainActionThisTurn) return false;

        if (card.costResources) {
            if ((card.costResources.NaturalResource || 0) > me.resources.natural) return false;
            if ((card.costResources.Population || 0) > me.resources.population) return false;
            if ((card.costResources.Technology || 0) > me.resources.technology) return false;
        }
        return true;
    };

    return (
                <Box
                    pos="absolute"
                    bottom={0}
                    left={0}
                    w="100%"
                    p="md"
                    style={{
                        pointerEvents: 'none',
                        display: 'flex',
                        justifyContent: 'center',
                        zIndex: 100,
                        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
                    }}
                >
            <Box style={{ pointerEvents: 'auto', width: '100%', overflowX: 'auto' }}>
                <Group 
                    align="flex-end" 
                    gap={uiDensity === 'compact' ? 'xs' : 'sm'} 
                    wrap="nowrap" 
                    style={{ width: 'max-content', margin: '0 auto' }}
                >
                    <AnimatePresence>
                        {me.hand.map((card, idx) => (
                            <GameCard 
                              key={card.id}
                              card={card}
                              playable={checkPlayable(card)}
                              onClick={() => beginPlayCard(card)}
                              canDiscard={canDiscard}
                              onDiscard={() => setDiscardTarget({ id: card.id, name: card.name })}
                              onContextMenu={(event) => {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  setCardContextMenu({ x: event.clientX, y: event.clientY, card });
                              }}
                              idx={idx}
                              uiDensity={uiDensity}
                              showShortcuts={showShortcuts}
                            />
                        ))}
                    </AnimatePresence>
                </Group>
            </Box>

                        <Modal
                            opened={!!discardTarget}
                            onClose={() => setDiscardTarget(null)}
                            centered
                            title="Confirm Discard"
                            withinPortal
                        >
                            <Stack gap="sm">
                                <Text size="sm">
                                    Discard {discardTarget?.name ?? 'this card'} and redraw?
                                </Text>
                                <Group justify="flex-end">
                                    <Button variant="default" onClick={() => setDiscardTarget(null)}>
                                        Cancel
                                    </Button>
                                    <Button color="red" onClick={() => discardTarget && handleDiscardCard(discardTarget.id)}>
                                        Discard Card
                                    </Button>
                                </Group>
                            </Stack>
                        </Modal>

                        <Modal
                            opened={!!targetingCard && !targetingCard.needsTradeOffer}
                            onClose={() => setTargetingCard(null)}
                            centered
                            title={targetingCard ? `Target Selection • ${targetingCard.card.name}` : 'Target Selection'}
                            withinPortal
                        >
                            {targetingCard ? (
                                <Stack gap="sm">
                                    <Text size="sm" c="dimmed">
                                        Select required targets to cast this card successfully.
                                    </Text>

                                    {targetingCard.needsPlayer ? (
                                        <Select
                                            label="Target Player"
                                            data={targetPlayerOptions}
                                            value={targetingCard.targetPlayerId}
                                            onChange={(value) => setTargetingCard((current) => {
                                                if (!current) return current;
                                                const nextPlayerId = value ?? '';
                                                const nextTileOptions = current.needsTile ? getTileOptionsForCard(current.card, nextPlayerId) : [];
                                                return {
                                                    ...current,
                                                    targetPlayerId: nextPlayerId,
                                                    targetTileId: current.needsTile
                                                        ? (nextTileOptions.some((option) => option.value === current.targetTileId)
                                                            ? current.targetTileId
                                                            : (nextTileOptions[0]?.value ?? ''))
                                                        : current.targetTileId,
                                                };
                                            })}
                                            searchable
                                            nothingFoundMessage="No valid opponents"
                                        />
                                    ) : null}

                                    {targetingCard.needsTile ? (
                                        <Select
                                            label="Target Tile"
                                            data={targetTileOptions}
                                            value={targetingCard.targetTileId}
                                            onChange={(value) => setTargetingCard((current) => current ? { ...current, targetTileId: value ?? '' } : current)}
                                            searchable
                                            nothingFoundMessage="No valid territories"
                                        />
                                    ) : null}

                                    <Group justify="space-between">
                                        <Text size="xs" c="dimmed">
                                            <Kbd>Esc</Kbd> Close • <Kbd>Enter</Kbd> Confirm
                                        </Text>
                                        <Group>
                                            <Button variant="default" onClick={() => setTargetingCard(null)}>Cancel</Button>
                                            <Button
                                                disabled={(targetingCard.needsPlayer && !targetingCard.targetPlayerId) || (targetingCard.needsTile && !targetingCard.targetTileId)}
                                                onClick={() => {
                                                    handlePlayCard(
                                                        targetingCard.card.id,
                                                        targetingCard.needsPlayer ? targetingCard.targetPlayerId : undefined,
                                                        targetingCard.needsTile ? targetingCard.targetTileId : undefined,
                                                    );
                                                    setTargetingCard(null);
                                                }}
                                            >
                                                Play Card
                                            </Button>
                                        </Group>
                                    </Group>
                                </Stack>
                            ) : null}
                        </Modal>

                        <Modal
                            opened={!!targetingCard && targetingCard.needsTradeOffer}
                            onClose={() => setTargetingCard(null)}
                            centered
                            title={targetingCard ? `Target Selection • ${targetingCard.card.name}` : 'Target Selection'}
                            withinPortal
                            size="auto"
                        >
                            {targetingCard && targetingCard.needsTradeOffer ? (
                                <HUDTradeComposer
                                    opened={true}
                                    players={gameState.players}
                                    socketId={socketId}
                                    onClose={() => setTargetingCard(null)}
                                    onSubmit={(payload) => {
                                        const { offer, request, targetPlayerId } = payload;
                                        dispatchAction({
                                            type: 'PLAY_CARD',
                                            cardId: targetingCard.card.id,
                                            targetPlayerId,
                                            offer,
                                            request,
                                        });
                                        setTargetingCard(null);
                                    }}
                                />
                            ) : null}
                        </Modal>

                        <Modal
                            opened={!!inspectedCard}
                            onClose={() => setInspectedCard(null)}
                            fullScreen={inspectedCard?.fullScreen ?? false}
                            centered={!inspectedCard?.fullScreen}
                            title={inspectedCard ? inspectedCard.card.name : 'Card Details'}
                            size={inspectedCard?.fullScreen ? '100%' : 'lg'}
                            withinPortal
                        >
                            {inspectedCard ? (
                                <Stack gap="sm">
                                    <Group justify="space-between">
                                        <Group gap="xs">
                                            <Badge color="indigo" variant="filled">{inspectedCard.card.type}</Badge>
                                            <Badge color={inspectedCard.card.alignment === 'Cooperative' ? 'teal' : inspectedCard.card.alignment === 'Selfish' ? 'red' : 'gray'}>
                                                {inspectedCard.card.alignment}
                                            </Badge>
                                        </Group>
                                        <Text size="xs" c="dimmed">Card ID: {inspectedCard.card.id}</Text>
                                    </Group>

                                    <Paper p="md" className="glass-panel">
                                        <Stack gap="xs">
                                            <Title order={4}>{inspectedCard.card.name}</Title>
                                            <Divider />
                                            <Group gap={6}>
                                                {inspectedCard.card.costResources?.NaturalResource ? <ResourceBadge type="NaturalResource" value={inspectedCard.card.costResources.NaturalResource} /> : null}
                                                {inspectedCard.card.costResources?.Population ? <ResourceBadge type="Population" value={inspectedCard.card.costResources.Population} /> : null}
                                                {inspectedCard.card.costResources?.Technology ? <ResourceBadge type="Technology" value={inspectedCard.card.costResources.Technology} /> : null}
                                                {!inspectedCard.card.costResources || Object.keys(inspectedCard.card.costResources).length === 0 ? (
                                                    <Badge color="gray" variant="light">No resource cost</Badge>
                                                ) : null}
                                            </Group>
                                            <Text size="sm" component="div">{renderResourceText(inspectedCard.card.description)}</Text>
                                        </Stack>
                                    </Paper>

                                    {inspectedCard.card.prerequisites?.length ? (
                                        <Paper p="md" className="glass-panel">
                                            <Stack gap={4}>
                                                <Text size="xs" c="dimmed" tt="uppercase" fw={700}>Prerequisites</Text>
                                                {inspectedCard.card.prerequisites.map((pre: string) => (
                                                    <Text key={pre} size="sm" component="div">• {renderResourceText(pre)}</Text>
                                                ))}
                                            </Stack>
                                        </Paper>
                                    ) : null}
                                </Stack>
                            ) : null}
                        </Modal>

                        <InGameContextMenu
                            opened={!!cardContextMenu}
                            x={cardContextMenu?.x ?? 0}
                            y={cardContextMenu?.y ?? 0}
                            title={cardContextMenu?.card?.name ?? 'Card Actions'}
                            onClose={() => setCardContextMenu(null)}
                            items={cardContextMenu ? [
                                {
                                    key: 'play',
                                    label: inferTargetRequirements(cardContextMenu.card).needsPlayer || inferTargetRequirements(cardContextMenu.card).needsTile ? 'Play with Target...' : 'Play Card',
                                    description: inferTargetRequirements(cardContextMenu.card).needsPlayer || inferTargetRequirements(cardContextMenu.card).needsTile
                                        ? 'Choose required targets and cast this card.'
                                        : 'Cast this card immediately.',
                                    tone: 'accent' as const,
                                    shortcut: 'Enter',
                                    disabled: !checkPlayable(cardContextMenu.card),
                                    onSelect: runPlayFromCardMenu,
                                },
                                {
                                    key: 'details',
                                    label: 'View Details',
                                    description: 'Read full description, costs, and prerequisites.',
                                    shortcut: 'I',
                                    onSelect: () => runInspectFromCardMenu(false),
                                },
                                {
                                    key: 'fullscreen',
                                    label: 'View Fullscreen',
                                    description: 'Open this card in fullscreen inspector mode.',
                                    shortcut: 'F',
                                    onSelect: () => runInspectFromCardMenu(true),
                                },
                                {
                                    key: 'discard',
                                    label: 'Discard and Redraw',
                                    description: 'Use your discard action for this turn.',
                                    tone: 'danger' as const,
                                    shortcut: 'Del',
                                    disabled: !canDiscard,
                                    onSelect: runDiscardFromCardMenu,
                                },
                            ] : []}
                        />
        </Box>
    );
};
