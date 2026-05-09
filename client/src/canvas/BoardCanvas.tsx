import { GAME_STATUS, TURN_PHASE } from '@board-game/shared';
import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Divider, Group, Modal, Paper, Stack, Text, Title, useComputedColorScheme, useMantineTheme } from '@mantine/core';
import { useGameStore } from '../store';
import { drawBoardFrame } from './boardRender';
import { hexToPixel, pixelToHex } from './boardMath';
import { BoardTileTooltip } from './BoardTileTooltip';
import { handleTileInteraction } from './tileInteractions';
import { InGameContextMenu } from '../shared/ui';

const LERP_FACTOR = 0.15; // Smoothness factor for camera

export const BoardCanvas = () => { // [SRS-UI-BOARD-001]
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const colorScheme = useComputedColorScheme();
    const gameState = useGameStore(state => state.gameState);
    const socketId = useGameStore(state => state.socketId);
    const dispatchAction = useGameStore(state => state.dispatchAction);

    // Use refs for values consumed by the canvas render loop — avoids
    // triggering React re-renders 60x/sec and stale closure issues.
    const cameraRef = useRef({ x: 0, y: 0, zoom: 1 });
    const targetCamera = useRef({ x: 0, y: 0, zoom: 1 });
    const animationFrameRef = useRef<number>();
    const gameStateRef = useRef(gameState);
    const colorSchemeRef = useRef(colorScheme);

    const [isDragging, setIsDragging] = useState(false);
    const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });
    const [hoveredTile, setHoveredTile] = useState<string | null>(null);
    const [selectedTile, setSelectedTile] = useState<string | null>(null);
    const [tileContextMenu, setTileContextMenu] = useState<{ x: number; y: number; tileId: string } | null>(null);
    const [inspectedTile, setInspectedTile] = useState<{ tileId: string; fullScreen: boolean } | null>(null);

    // Sync React state → refs consumed by the render loop
    const hoveredTileRef = useRef(hoveredTile);
    const selectedTileRef = useRef(selectedTile);
    useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
    useEffect(() => { colorSchemeRef.current = colorScheme; }, [colorScheme]);
    useEffect(() => { hoveredTileRef.current = hoveredTile; }, [hoveredTile]);
    useEffect(() => { selectedTileRef.current = selectedTile; }, [selectedTile]);

    const theme = useMantineTheme();
    const me = socketId ? gameState?.players?.[socketId] : null;
    const isMyTurn = !!gameState && gameState.turnOrder[gameState.currentTurnIndex] === socketId;

    const getTileIdFromPointer = (clientX: number, clientY: number): string | null => {
        const { mx, my } = screenToWorld(clientX, clientY);
        const { q, r } = pixelToHex(mx, my);
        const id = `${q},${r}`;
        return gameState?.board[id] ? id : null;
    };

    const getTileScreenPosition = (tileId: string): { x: number; y: number } | null => {
        const canvas = canvasRef.current;
        const tile = gameState?.board?.[tileId];
        if (!canvas || !tile) return null;

        const { x, y } = hexToPixel(tile.q, tile.r);
        return {
            x: canvas.width / 2 + cameraRef.current.x + x * cameraRef.current.zoom,
            y: canvas.height / 2 + cameraRef.current.y + y * cameraRef.current.zoom,
        };
    };

    const getDefaultFocusedTile = (): string | null => {
        if (selectedTile && gameState?.board?.[selectedTile]) return selectedTile;
        if (hoveredTile && gameState?.board?.[hoveredTile]) return hoveredTile;
        return Object.keys(gameState?.board || {})[0] ?? null;
    };

    const moveSelectedTile = (direction: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown') => {
        const currentId = getDefaultFocusedTile();
        if (!currentId || !gameState?.board?.[currentId]) return;

        const current = gameState.board[currentId];
        const neighbors = {
            ArrowLeft: `${current.q - 1},${current.r}`,
            ArrowRight: `${current.q + 1},${current.r}`,
            ArrowUp: `${current.q + 1},${current.r - 1}`,
            ArrowDown: `${current.q - 1},${current.r + 1}`,
        };

        const nextId = neighbors[direction];
        if (gameState.board[nextId]) {
            setSelectedTile(nextId);
            setHoveredTile(nextId);
        }
    };

    const openTileContextMenu = (tileId: string) => {
        const tilePosition = getTileScreenPosition(tileId);
        if (!tilePosition) return;

        setSelectedTile(tileId);
        setTileContextMenu({ x: tilePosition.x, y: tilePosition.y, tileId });
    };

    const canTriggerTileAction = (tileId: string): boolean => {
        if (!gameState || !socketId) return false;
        const tile = gameState.board?.[tileId];
        if (!tile) return false;
        if (tile.ownerId === socketId) return false;

        if (gameState.status === GAME_STATUS.SETUP) {
            const setupActiveIndex = gameState.setupActiveIndex ?? null;
            const isMySetupTurn = setupActiveIndex !== null
                && (gameState.setupOrder || [])[setupActiveIndex] === socketId;
            return isMySetupTurn && !tile.ownerId;
        }

        if (gameState.status !== GAME_STATUS.PLAYING) return false;
        return isMyTurn && !me?.isCollapsed;
    };

    const runTileInspect = (fullScreen: boolean, tileId?: string) => {
        const activeTileId = tileId ?? tileContextMenu?.tileId;
        if (!activeTileId) {
            return;
        }

        setInspectedTile({ tileId: activeTileId, fullScreen });
        setTileContextMenu(null);
    };

    const runTileAction = (tileId?: string) => {
        const activeTileId = tileId ?? tileContextMenu?.tileId;
        if (!activeTileId || !canTriggerTileAction(activeTileId)) {
            return;
        }

        handleTileInteraction({
            gameState,
            socketId,
            tileId: activeTileId,
            dispatchAction,
        });
        setTileContextMenu(null);
    };

    const getTileActionLabel = (tileId: string): string => {
        const tile = gameState?.board?.[tileId];
        if (!tile) return 'No Action';

        if (gameState?.status === GAME_STATUS.SETUP) {
            return 'Claim Setup Tile';
        }

        return tile.ownerId ? 'Contest Territory' : 'Annex Territory';
    };

    // Canvas render loop — reads exclusively from refs, never calls setState
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const renderFrame = () => {
            const gs = gameStateRef.current;
            if (!gs) {
                animationFrameRef.current = requestAnimationFrame(renderFrame);
                return;
            }

            const cam = cameraRef.current;
            const target = targetCamera.current;
            const isDark = colorSchemeRef.current === 'dark';
            const hovered = hoveredTileRef.current;
            const selected = selectedTileRef.current;

            // Camera lerp — mutate ref directly, NO React setState
            cam.x += (target.x - cam.x) * LERP_FACTOR;
            cam.y += (target.y - cam.y) * LERP_FACTOR;
            cam.zoom += (target.zoom - cam.zoom) * LERP_FACTOR;

            drawBoardFrame({
                ctx,
                canvasWidth: canvas.width,
                canvasHeight: canvas.height,
                camera: cam,
                gameState: gs,
                hoveredTileId: hovered,
                selectedTileId: selected,
                theme,
                isDark,
            });

            animationFrameRef.current = requestAnimationFrame(renderFrame);
        };

        animationFrameRef.current = requestAnimationFrame(renderFrame);

        return () => {
            cancelAnimationFrame(animationFrameRef.current!);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [theme]);

    // Housekeeping for mouse events
    const screenToWorld = (clientX: number, clientY: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return { mx: 0, my: 0 };
        return {
            mx: (clientX - canvas.width/2 - targetCamera.current.x) / targetCamera.current.zoom,
            my: (clientY - canvas.height/2 - targetCamera.current.y) / targetCamera.current.zoom,
        };
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '100dvh', overflow: 'hidden' }}>
            <canvas 
                ref={canvasRef}
                tabIndex={0}
                role="application"
                aria-label="Interactive game board"
                aria-describedby="board-keyboard-help"
                style={{ display: 'block', cursor: isDragging ? 'grabbing' : 'grab', outline: 'none' }}
                onFocus={() => {
                    const defaultTile = getDefaultFocusedTile();
                    if (defaultTile) {
                        setSelectedTile(defaultTile);
                    }
                }}
                onKeyDown={(e) => {
                    if (!gameState) return;

                    if (e.key === 'Escape') {
                        e.preventDefault();
                        if (inspectedTile) {
                            setInspectedTile(null);
                        } else if (tileContextMenu) {
                            setTileContextMenu(null);
                        }
                        return;
                    }

                    const currentTileId = getDefaultFocusedTile();
                    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && currentTileId) {
                        e.preventDefault();
                        moveSelectedTile(e.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown');
                        return;
                    }

                    if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && currentTileId) {
                        e.preventDefault();
                        openTileContextMenu(currentTileId);
                        return;
                    }

                    if (e.key === 'Enter' && currentTileId && !inspectedTile) {
                        e.preventDefault();
                        openTileContextMenu(currentTileId);
                    }
                }}
                onMouseDown={(e) => { 
                    if (e.button !== 0) return;
                    setIsDragging(true); 
                    setLastMouse({ x: e.clientX, y: e.clientY }); 
                }}
                onMouseMove={(e) => {
                    const { mx, my } = screenToWorld(e.clientX, e.clientY);
                    const { q, r } = pixelToHex(mx, my);
                    const id = `${q},${r}`;
                    setHoveredTile(gameState?.board[id] ? id : null);
                    setLastMouse({ x: e.clientX, y: e.clientY });

                    if (isDragging) {
                        targetCamera.current.x += (e.clientX - lastMouse.x);
                        targetCamera.current.y += (e.clientY - lastMouse.y);
                    }
                }}
                onMouseUp={(e) => {
                    if (e.button !== 0) return;
                    setIsDragging(false);
                    const { mx, my } = screenToWorld(e.clientX, e.clientY);
                    const { q, r } = pixelToHex(mx, my);
                    const id = `${q},${r}`;
                    if (gameState?.board[id]) {
                        const wasSelected = id === selectedTile;
                        setSelectedTile(wasSelected ? null : id);
                        if (!wasSelected) {
                            handleTileInteraction({
                                gameState,
                                socketId,
                                tileId: id,
                                dispatchAction,
                            });
                        }
                    }
                }}
                onContextMenu={(e) => {
                    e.preventDefault();
                    const tileId = getTileIdFromPointer(e.clientX, e.clientY);
                    if (!tileId) {
                        setTileContextMenu(null);
                        return;
                    }
                    setSelectedTile(tileId);
                    setTileContextMenu({ x: e.clientX, y: e.clientY, tileId });
                }}
                onWheel={(e) => {
                    const delta = e.deltaY > 0 ? 0.8 : 1.2;
                    targetCamera.current.zoom = Math.max(0.2, Math.min(4, targetCamera.current.zoom * delta));
                }}
            />

            <BoardTileTooltip hoveredTile={hoveredTile} lastMouse={lastMouse} gameState={gameState} />

            <InGameContextMenu
                opened={!!tileContextMenu}
                x={tileContextMenu?.x ?? 0}
                y={tileContextMenu?.y ?? 0}
                title={tileContextMenu ? `Sector ${tileContextMenu.tileId}` : 'Territory'}
                onClose={() => setTileContextMenu(null)}
                items={tileContextMenu ? [
                    {
                        key: 'inspect',
                        label: 'View Territory Details',
                        description: 'Inspect owner, resource output, and strategic metadata.',
                        tone: 'accent' as const,
                        shortcut: 'V',
                        onSelect: () => runTileInspect(false, tileContextMenu?.tileId),
                    },
                    {
                        key: 'fullscreen',
                        label: 'View Fullscreen',
                        description: 'Open detailed territory panel in fullscreen mode.',
                        shortcut: 'F',
                        onSelect: () => runTileInspect(true, tileContextMenu?.tileId),
                    },
                    {
                        key: 'act',
                        label: getTileActionLabel(tileContextMenu.tileId),
                        description: 'Issue the default territory action for this tile.',
                        tone: 'accent' as const,
                        shortcut: 'A',
                        disabled: !canTriggerTileAction(tileContextMenu.tileId),
                        onSelect: () => runTileAction(tileContextMenu?.tileId),
                    },
                ] : []}
            />

            <Text id="board-keyboard-help" size="xs" c="dimmed" style={{ position: 'absolute', left: -9999, top: 'auto' }}>
                Use arrow keys to move board selection. Press Shift plus F10 or the Context Menu key for tile actions.
            </Text>

            <Modal
                opened={!!inspectedTile}
                onClose={() => setInspectedTile(null)}
                title={inspectedTile ? `Territory ${inspectedTile.tileId}` : 'Territory'}
                fullScreen={inspectedTile?.fullScreen ?? false}
                centered={!inspectedTile?.fullScreen}
                size={inspectedTile?.fullScreen ? '100%' : 'lg'}
                withinPortal
            >
                {inspectedTile && gameState?.board?.[inspectedTile.tileId] ? (
                    (() => {
                        const tile = gameState.board[inspectedTile.tileId];
                        const owner = tile.ownerId ? gameState.players[tile.ownerId] : null;
                        return (
                            <Stack gap="sm">
                                <Paper p="md" className="glass-panel">
                                    <Stack gap="xs">
                                        <Group justify="space-between">
                                            <Title order={4}>Sector {inspectedTile.tileId}</Title>
                                            <Group gap="xs">
                                                {tile.isHome ? <Badge color="yellow">Home Tile</Badge> : null}
                                                <Badge color={owner ? 'teal' : 'gray'}>{owner ? 'Claimed' : 'Unclaimed'}</Badge>
                                            </Group>
                                        </Group>
                                        <Divider />
                                        <Text size="sm"><strong>Owner:</strong> {owner ? owner.name : 'None'}</Text>
                                        <Text size="sm"><strong>Resource:</strong> {tile.resourcePrefix || 'Barren'}</Text>
                                        {owner ? (
                                            <Text size="sm">
                                                <strong>Owner AP:</strong> {owner.advancementPoints} • <strong>Resources:</strong>{' '}
                                                N {owner.resources.natural}, P {owner.resources.population}, T {owner.resources.technology}
                                            </Text>
                                        ) : null}
                                    </Stack>
                                </Paper>

                                <Paper p="md" className="glass-panel">
                                    <Stack gap={4}>
                                        <Text size="xs" c="dimmed" tt="uppercase" fw={700}>Suggested Actions</Text>
                                        <Text size="sm">• Right-click this tile anytime to access quick actions and extended details.</Text>
                                        <Text size="sm">• Use Annex on unclaimed sectors and Contest on enemy-controlled sectors.</Text>
                                        <Text size="sm">• Home tiles are strategic anchors and worth protecting.</Text>
                                    </Stack>
                                </Paper>

                                <Group justify="flex-end">
                                    <Button
                                        disabled={!canTriggerTileAction(inspectedTile.tileId)}
                                        onClick={() => {
                                            handleTileInteraction({
                                                gameState,
                                                socketId,
                                                tileId: inspectedTile.tileId,
                                                dispatchAction,
                                            });
                                        }}
                                    >
                                        {getTileActionLabel(inspectedTile.tileId)}
                                    </Button>
                                </Group>
                            </Stack>
                        );
                    })()
                ) : null}
            </Modal>
        </div>
    );
};
