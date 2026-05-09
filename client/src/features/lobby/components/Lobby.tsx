import { LOBBY_MODE, type LobbyMode } from '../../../constants/state';
import { useState, useEffect } from 'react';
import {
    Stack, Container, Group, Box, Modal, Button, Text, Tabs, Center, ThemeIcon
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '@board-game/shared';
import { IconWorld, IconChartBar, IconSettings, IconUsers } from '@tabler/icons-react';
import { useGameStore } from '../../../store';
import { LobbyJoinForm, LobbyStats } from './index';
import { LobbyPlayerList } from './LobbyPlayerList';
import { LobbyGameSettings } from './LobbyGameSettings';
import { LobbyHeader } from './LobbyHeader';
import { LobbyConnectionBanner } from './LobbyConnectionBanner';
import { LobbyStartPanel } from './LobbyStartPanel';
import { Chat } from '../../chat';
import { profileManager, notify, soundManager } from '../../../utils';

interface LobbyProps {
    onBack?: () => void;
    mode?: LobbyMode;
}

export const Lobby = ({ onBack, mode = LOBBY_MODE.BROWSE }: LobbyProps) => {
    const { setPlayerDetails, dispatchAction, gameState, socketId, roomId, connectionStatus, globalLobby } = useGameStore();
    const safeGlobalLobby = globalLobby ?? { rooms: [], chatMessages: [] };
    const [room, setRoom] = useState(roomId || '');
    const [pendingKick, setPendingKick] = useState<{ playerId: string; playerName: string } | null>(null);
    const playerName = profileManager.getName();

    useEffect(() => {
        if (roomId && !room) setRoom(roomId);
    }, [roomId]);

    const handleJoin = (password?: string) => {
        if (!playerName.trim()) {
            notify.usernameRequired();
            return;
        }
        if (!room.trim()) return;
        soundManager.play('click');
        setPlayerDetails(playerName.trim(), room.trim());
        dispatchAction({ type: 'JOIN_ROOM', roomId: room.trim(), playerName: playerName.trim(), password });
    };

    const handleCreate = (settings: { roomName?: string; isLocked: boolean; password?: string; allowSpectators: boolean }) => {
        if (!playerName.trim()) {
            notify.usernameRequired();
            return;
        }
        if (!room.trim()) return;
        soundManager.play('click');
        setPlayerDetails(playerName.trim(), room.trim());
        dispatchAction({
            type: 'CREATE_ROOM',
            roomId: room.trim(),
            playerName: playerName.trim(),
            roomName: settings.roomName,
            isLocked: settings.isLocked,
            password: settings.password,
            allowSpectators: settings.allowSpectators,
        });
    };

    const handleSpectate = (targetRoomId: string) => {
        if (!playerName.trim()) {
            notify.usernameRequired();
            return;
        }
        if (!targetRoomId.trim()) return;
        soundManager.play('click');
        setPlayerDetails(playerName.trim(), targetRoomId.trim());
        dispatchAction({ type: 'JOIN_ROOM', roomId: targetRoomId.trim(), playerName: playerName.trim(), asSpectator: true });
    };

    const handleToggleReady = () => { // [SRS-UI-LOBBY-002]
        soundManager.play('click');
        dispatchAction({ type: 'TOGGLE_READY' });
    };

    const handleUpdateProfile = (profile: { name?: string; color?: string; avatar?: string }) => { // [SRS-UI-LOBBY-001]
        dispatchAction({ type: 'UPDATE_PROFILE', ...profile });
    };

    const handleKickPlayer = (playerId: string, playerName: string) => {
        setPendingKick({ playerId, playerName });
    };

    const confirmKick = () => {
        if (!pendingKick) {
            return;
        }

        soundManager.play('click');
        dispatchAction({ type: 'KICK_PLAYER', targetPlayerId: pendingKick.playerId });
        setPendingKick(null);
    };

    const isHost = !!(gameState && gameState.turnOrder[0] === socketId);
    const players = gameState ? (Object.values(gameState.players) as Player[]) : [];
    const currentRoomSummary = gameState ? safeGlobalLobby.rooms.find((entry) => entry.roomId === gameState.roomId) : undefined;
    const playerCount = gameState ? Object.keys(gameState.players).length : 0;
    const allReady = players.length > 0 && players.every((p) => p.isReady);
    const readyCount = players.filter((p) => p.isReady).length;
    const waitingCount = playerCount - readyCount;
    const isMobile = useMediaQuery('(max-width: 48em)');

    return (
        <Box
            style={{
                minHeight: '100dvh',
                background:
                    'radial-gradient(circle at 12% 16%, light-dark(rgba(125, 211, 252, 0.24), rgba(34, 211, 238, 0.14)) 0%, transparent 42%), radial-gradient(circle at 86% 8%, light-dark(rgba(147, 197, 253, 0.18), rgba(59, 130, 246, 0.2)) 0%, transparent 36%), linear-gradient(170deg, light-dark(#f8fbff, #0f172a) 0%, light-dark(#edf2ff, #111827) 100%)',
                overflowY: 'auto',
                overflowX: 'hidden'
            }}
        >
            <Container size="xl" w="100%" py="xl" px="md" style={{ position: 'relative' }}>
                <LobbyConnectionBanner connectionStatus={connectionStatus} />
                <AnimatePresence mode="wait">
                {!gameState ? (
                    <motion.div key="join" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                    <Tabs defaultValue="browse" variant="pills" radius="xl" color="blue" mb="xl">
                        <Tabs.List justify="center">
                            <Tabs.Tab value="browse" leftSection={<IconWorld size={14} />}>Lobby Directory</Tabs.Tab>
                            <Tabs.Tab value="stats" leftSection={<IconChartBar size={14} />}>Global Statistics</Tabs.Tab>
                        </Tabs.List>

                        <Tabs.Panel value="browse" pt="xl">
                            <LobbyJoinForm 
                                room={room} setRoom={setRoom}
                                onJoin={handleJoin}
                                onCreate={handleCreate}
                                onSpectate={handleSpectate}
                                lobbyRooms={safeGlobalLobby.rooms}
                                globalChatMessages={safeGlobalLobby.chatMessages}
                                onSendGlobalChat={(text) => dispatchAction({ type: 'GLOBAL_CHAT', text })}
                                onSelectRoom={(selectedRoomId) => setRoom(selectedRoomId)}
                                onBack={onBack}
                                mode={mode}
                            />
                        </Tabs.Panel>

                        <Tabs.Panel value="stats" pt="xl">
                            <LobbyStats />
                        </Tabs.Panel>
                    </Tabs>
                    </motion.div>
                ) : (
                    <motion.div key="lobby" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                    <Stack gap="md">
                        <LobbyHeader 
                            roomId={gameState.roomId}
                            playerCount={playerCount}
                            isHost={isHost}
                        />

                        <Group grow align="flex-start" gap="md" wrap="wrap">
                            {/* Left Column: Players + Config */}
                            <Stack gap="md" style={{ flex: '1 1 18.75rem', minWidth: 'min(100%, 17.5rem)' }}>
                                <LobbyPlayerList
                                    gameState={gameState}
                                    socketId={socketId}
                                    isHost={isHost}
                                    onKickPlayer={handleKickPlayer}
                                />
                                
                                <LobbyGameSettings 
                                    gameState={gameState} 
                                    isHost={isHost} 
                                    socketId={socketId}
                                    roomSummary={currentRoomSummary}
                                    dispatchAction={dispatchAction}
                                    handleUpdateProfile={handleUpdateProfile}
                                    handleToggleReady={handleToggleReady}
                                />

                                <LobbyStartPanel
                                    isHost={isHost}
                                    playerCount={playerCount}
                                    allReady={allReady}
                                    waitingCount={waitingCount}
                                    readyCount={readyCount}
                                    onStartGame={() => dispatchAction({ type: 'START_GAME' })} // [SRS-UI-LOBBY-002]
                                />
                            </Stack>

                            {/* Right Column: Chat */}
                            <Chat key="lobby-chat" height={isMobile ? 360 : 480} />
                        </Group>
                    </Stack>
                    </motion.div>
                )}
                </AnimatePresence>
            </Container>

            <Modal
                opened={!!pendingKick}
                onClose={() => setPendingKick(null)}
                centered
                title="Remove Player"
                withinPortal
            >
                <Stack gap="sm">
                    <Text size="sm">
                        Remove {pendingKick?.playerName ?? 'this player'} from the lobby?
                    </Text>
                    <Group justify="flex-end">
                        <Button variant="default" onClick={() => setPendingKick(null)}>
                            Cancel
                        </Button>
                        <Button color="red" onClick={confirmKick}>
                            Remove Player
                        </Button>
                    </Group>
                </Stack>
            </Modal>
        </Box>
    );
};
