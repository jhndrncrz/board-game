import { LOBBY_MODE, type LobbyMode } from '../../../constants/state';
import { Card, Stack, Title, Text, Divider, TextInput, Button, Group, Switch, PasswordInput, SimpleGrid, Badge, ScrollArea, ActionIcon, Paper, ThemeIcon, RingProgress, Alert, Textarea, Tooltip } from '@mantine/core';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { IconSend, IconWorld, IconUsersGroup, IconLock, IconEye, IconRocket, IconAlertCircle } from '@tabler/icons-react';
import { profileManager, notify } from '../../../utils';
import { ChatMessage, LobbyRoomSummary , GAME_STATUS, TURN_PHASE} from '@board-game/shared';
import { ChatMessageItem, StatePanel } from '../../../shared/ui';

const ROOM_CODE_MIN_LENGTH = 3;
const ROOM_CODE_MAX_LENGTH = 20;
const ROOM_NAME_MAX_LENGTH = 50;
const PASSWORD_MIN_LENGTH = 4;
const PASSWORD_MAX_LENGTH = 32;
const CHAT_MESSAGE_MAX_LENGTH = 500;
const USERNAME_MIN_LENGTH = 2;
const USERNAME_MAX_LENGTH = 30;

function validateUsername(value: string | undefined) {
  if (!value) {
    return { isValid: false, error: 'Username is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Username cannot be empty or just whitespace' };
  }

  if (trimmed.length < USERNAME_MIN_LENGTH) {
    return { isValid: false, error: `Username must be at least ${USERNAME_MIN_LENGTH} characters` };
  }

  if (trimmed.length > USERNAME_MAX_LENGTH) {
    return { isValid: false, error: `Username cannot exceed ${USERNAME_MAX_LENGTH} characters` };
  }

  if (!/^[a-zA-Z0-9_\-.\s]+$/.test(trimmed)) {
    return { isValid: false, error: 'Username can only contain letters, numbers, spaces, hyphens, underscores, and periods' };
  }

  return { isValid: true };
}

function validateRoomCode(value: string | undefined) {
  if (!value) {
    return { isValid: false, error: 'Room code is required' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Room code cannot be empty' };
  }

  if (trimmed.length < ROOM_CODE_MIN_LENGTH) {
    return { isValid: false, error: `Room code must be at least ${ROOM_CODE_MIN_LENGTH} characters` };
  }

  if (trimmed.length > ROOM_CODE_MAX_LENGTH) {
    return { isValid: false, error: `Room code cannot exceed ${ROOM_CODE_MAX_LENGTH} characters` };
  }

  if (!/^[a-zA-Z0-9\-]+$/.test(trimmed)) {
    return { isValid: false, error: 'Room code can only contain letters, numbers, and hyphens' };
  }

  return { isValid: true };
}

function validateRoomName(value: string | undefined) {
  if (!value || value.trim().length === 0) {
    return { isValid: true };
  }

  if (value.length > ROOM_NAME_MAX_LENGTH) {
    return { isValid: false, error: `Room name cannot exceed ${ROOM_NAME_MAX_LENGTH} characters` };
  }

  return { isValid: true };
}

function validatePassword(value: string | undefined) {
  if (!value) {
    return { isValid: false, error: 'Password is required' };
  }

  if (value.length === 0) {
    return { isValid: false, error: 'Password cannot be empty' };
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    return { isValid: false, error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters` };
  }

  if (value.length > PASSWORD_MAX_LENGTH) {
    return { isValid: false, error: `Password cannot exceed ${PASSWORD_MAX_LENGTH} characters` };
  }

  return { isValid: true };
}

function validateChatMessage(value: string | undefined) {
  if (!value) {
    return { isValid: false, error: 'Message cannot be empty' };
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return { isValid: false, error: 'Message cannot contain only whitespace' };
  }

  if (trimmed.length > CHAT_MESSAGE_MAX_LENGTH) {
    return { isValid: false, error: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters (${trimmed.length}/${CHAT_MESSAGE_MAX_LENGTH})` };
  }

  return { isValid: true };
}

interface LobbyJoinFormProps {
  room: string;
  setRoom: (room: string) => void;
  onJoin: (password?: string) => void;
  onCreate: (settings: { roomName?: string; isLocked: boolean; password?: string; allowSpectators: boolean }) => void;
  onSpectate: (roomId: string) => void;
  lobbyRooms: LobbyRoomSummary[];
  globalChatMessages: ChatMessage[];
  onSendGlobalChat: (text: string) => void;
  onSelectRoom: (roomId: string) => void;
  onBack?: () => void;
  mode?: LobbyMode;
}

export const LobbyJoinForm = ({
  room,
  setRoom,
  onJoin,
  onCreate,
  onSpectate,
  lobbyRooms,
  globalChatMessages,
  onSendGlobalChat,
  onSelectRoom,
  onBack,
  mode = LOBBY_MODE.BROWSE
}: LobbyJoinFormProps) => {
  const [roomName, setRoomName] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [password, setPassword] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [allowSpectators, setAllowSpectators] = useState(true);
  const [globalChatInput, setGlobalChatInput] = useState('');

  // Validation error states
  const [roomCodeError, setRoomCodeError] = useState<string | undefined>();
  const [roomNameError, setRoomNameError] = useState<string | undefined>();
  const [createPasswordError, setCreatePasswordError] = useState<string | undefined>();
  const [joinPasswordError, setJoinPasswordError] = useState<string | undefined>();
  const [chatError, setChatError] = useState<string | undefined>();

  const playerName = profileManager.getName();
  const activeRoomCount = lobbyRooms.filter((entry) => entry.status === GAME_STATUS.LOBBY).length;
  const inGameRoomCount = lobbyRooms.filter((entry) => entry.status !== GAME_STATUS.LOBBY).length;

  // Validate room code when it changes
  useEffect(() => {
    if (room.length === 0) {
      setRoomCodeError(undefined);
      return;
    }
    const validation = validateRoomCode(room);
    setRoomCodeError(validation.isValid ? undefined : validation.error);
  }, [room]);

  // Validate room name when it changes
  useEffect(() => {
    if (roomName.length === 0) {
      setRoomNameError(undefined);
      return;
    }
    const validation = validateRoomName(roomName);
    setRoomNameError(validation.isValid ? undefined : validation.error);
  }, [roomName]);

  // Validate create password when locked is toggled or password changes
  useEffect(() => {
    if (!isLocked || password.length === 0) {
      setCreatePasswordError(undefined);
      return;
    }
    if (isLocked) {
      const validation = validatePassword(password);
      setCreatePasswordError(validation.isValid ? undefined : validation.error);
    }
  }, [password, isLocked]);

  // Validate join password
  useEffect(() => {
    if (joinPassword.length === 0) {
      setJoinPasswordError(undefined);
      return;
    }
    // Only validate if user has entered something
    if (!joinPassword.trim()) {
      setJoinPasswordError(undefined);
      return;
    }
    const validation = validatePassword(joinPassword);
    setJoinPasswordError(validation.isValid ? undefined : validation.error);
  }, [joinPassword]);

  const handleJoin = () => {
    if (!playerName.trim()) {
      notify.usernameRequired();
      return;
    }

    // Validate room code
    const roomValidation = validateRoomCode(room);
    if (!roomValidation.isValid) {
      setRoomCodeError(roomValidation.error);
      notify.invalidRoomCode(roomValidation.error);
      return;
    }

    // Validate join password if provided
    if (joinPassword.trim()) {
      const passwordValidation = validatePassword(joinPassword);
      if (!passwordValidation.isValid) {
        setJoinPasswordError(passwordValidation.error);
        notify.invalidPassword(passwordValidation.error);
        return;
      }
    }

    notify.connecting();
    onJoin(joinPassword.trim() || undefined);
  };

  const handleCreate = () => {
    if (!playerName.trim()) {
      notify.usernameRequired();
      return;
    }

    // Validate room code
    const roomValidation = validateRoomCode(room);
    if (!roomValidation.isValid) {
      setRoomCodeError(roomValidation.error);
      notify.invalidRoomCode(roomValidation.error);
      return;
    }

    // Validate room name
    const nameValidation = validateRoomName(roomName);
    if (!nameValidation.isValid) {
      setRoomNameError(nameValidation.error);
      notify.invalidRoomName(nameValidation.error);
      return;
    }

    // Validate password if locked
    if (isLocked) {
      const passwordValidation = validatePassword(password);
      if (!passwordValidation.isValid) {
        setCreatePasswordError(passwordValidation.error);
        notify.invalidPassword(passwordValidation.error);
        return;
      }
    }

    notify.creatingLobby();
    onCreate({ roomName: roomName.trim(), isLocked, password: password.trim(), allowSpectators });
  };

  const handleSendGlobalChat = () => {
    const chatValidation = validateChatMessage(globalChatInput);
    if (!chatValidation.isValid) {
      setChatError(chatValidation.error);
      notify.invalidMessage(chatValidation.error);
      return;
    }
    onSendGlobalChat(globalChatInput.trim());
    setGlobalChatInput('');
    setChatError(undefined);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (mode === LOBBY_MODE.CREATE) handleCreate();
      else handleJoin();
    }
  };

  return (
    <Card
      p="xl"
      radius="xl"
      style={{
        width: '100%',
        margin: '0 auto',
        border: '1px solid light-dark(rgba(59, 130, 246, 0.14), rgba(56, 189, 248, 0.16))',
        background:
          'linear-gradient(160deg, light-dark(rgba(255, 255, 255, 0.9), rgba(17, 24, 39, 0.82)) 0%, light-dark(rgba(248, 250, 252, 0.74), rgba(15, 23, 42, 0.7)) 100%)',
        backdropFilter: 'blur(10px)'
      }}
      component={motion.div}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
    >
      <Stack align="center" gap="xs" mb="lg">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }}>
          <Group gap="xs">
          <ThemeIcon size="lg" radius="xl" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
            <IconWorld size={18} />
          </ThemeIcon>
          <Text size="xs" fw={700} tt="uppercase" c="dimmed" style={{ letterSpacing: '0.14em' }}>
            Matchmaking Network
          </Text>
          </Group>
        </motion.div>
        <Title
          order={1}
          style={{
            background: 'linear-gradient(128deg, var(--mantine-color-blue-7) 0%, var(--mantine-color-cyan-5) 48%, var(--mantine-color-gameTeal-8) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: 'clamp(2rem, 5vw, 2.75rem)',
            textAlign: 'center'
          }}
        >
          {mode === LOBBY_MODE.CREATE ? 'Create Room' : 'Global Lobby'}
        </Title>
        <Text size="sm" c="dimmed" ta="center">
          {mode === LOBBY_MODE.CREATE 
            ? 'Set up your world and invite others to join the Global Accord.' 
            : 'Browse the global lobby, open rooms, and join an existing session of Global Accord.'}
        </Text>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: 'easeOut', delay: 0.08 }}>
          <Group gap="xs" wrap="wrap" justify="center">
          <Badge variant="light" color="gray">Username: {playerName || 'Set in Settings'}</Badge>
          <Badge variant="dot" color="teal">{lobbyRooms.length} listed rooms</Badge>
        </Group>
          </motion.div>
      </Stack>

      <Divider mb="lg" color="gray" opacity={0.2} />

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg" verticalSpacing="lg">
        <Stack gap="md">
          <Paper
            p="md"
            radius="lg"
            component={motion.div}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut', delay: 0.04 }}
            style={{
              border: '1px solid light-dark(rgba(59, 130, 246, 0.15), rgba(56, 189, 248, 0.18))',
              background: 'light-dark(rgba(255, 255, 255, 0.8), rgba(30, 41, 59, 0.45))'
            }}
          >
            <Group justify="space-between" align="flex-start" mb="sm">
              <Stack gap={2}>
                <Text fw={800}>Access Room</Text>
                <Text size="xs" c="dimmed">Use a room code to join, spectate, or create a public lobby.</Text>
              </Stack>
              <ThemeIcon variant="light" radius="xl" color="blue" size="lg">
                <IconRocket size={18} />
              </ThemeIcon>
            </Group>

          <TextInput
            id="input-room-id"
            label="Room Code"
            placeholder={mode === LOBBY_MODE.CREATE ? 'Set room code' : 'Enter room code'}
            value={room}
            maxLength={ROOM_CODE_MAX_LENGTH}
            onChange={(e) => setRoom(e.currentTarget.value)}
            onKeyDown={handleKeyDown}
            size="md"
            classNames={{ input: 'glass-input' }}
            error={roomCodeError}
            description={!roomCodeError ? '3-20 alphanumeric characters' : undefined}
          />
          {mode !== LOBBY_MODE.CREATE && (
            <PasswordInput
              id="input-join-password"
              label="Lobby Password (if locked)"
              placeholder="Optional"
              value={joinPassword}
              maxLength={PASSWORD_MAX_LENGTH}
              onChange={(e) => setJoinPassword(e.currentTarget.value)}
              error={joinPasswordError}
              description={!joinPasswordError ? '4-32 characters if required' : undefined}
            />
          )}
          {mode === LOBBY_MODE.CREATE && (
            <>
              <TextInput
                id="input-room-name"
                label="Lobby Name"
                placeholder="Optional display name"
                value={roomName}
                maxLength={ROOM_NAME_MAX_LENGTH}
                onChange={(e) => setRoomName(e.currentTarget.value)}
                error={roomNameError}
                description={!roomNameError ? 'Leave blank for auto-generated name (max 50 chars)' : undefined}
              />
              <Switch
                checked={isLocked}
                onChange={(e) => setIsLocked(e.currentTarget.checked)}
                label="Lock lobby"
              />
              {isLocked && (
                <PasswordInput
                  id="input-room-password"
                  label="Lobby Password"
                  placeholder="Required to join"
                  value={password}
                  maxLength={PASSWORD_MAX_LENGTH}
                  onChange={(e) => setPassword(e.currentTarget.value)}
                  error={createPasswordError}
                  description={!createPasswordError ? '4-32 characters required' : undefined}
                />
              )}
              <Switch
                checked={allowSpectators}
                onChange={(e) => setAllowSpectators(e.currentTarget.checked)}
                label="Allow spectators"
              />
            </>
          )}
          <Group grow mt="xs">
            <Button
              id="btn-join-room"
              onClick={mode === LOBBY_MODE.CREATE ? handleCreate : handleJoin}
              size="lg"
              variant="gradient"
              gradient={{ from: 'blue', to: 'teal', deg: 135 }}
              disabled={!playerName.trim() || !room.trim()}
            >
              {mode === LOBBY_MODE.CREATE ? 'Create Room' : 'Join Room'}
            </Button>
            {mode !== LOBBY_MODE.CREATE && (
              <Button
                id="btn-spectate-room"
                variant="light"
                size="lg"
                disabled={!playerName.trim() || !room.trim()}
                onClick={() => onSpectate(room.trim())}
              >
                Spectate
              </Button>
            )}
          </Group>
          {onBack && (
            <Button variant="subtle" color="gray" onClick={onBack} mt="xs">
              Back to Menu
            </Button>
          )}
          </Paper>

          <Paper
            p="md"
            radius="lg"
            component={motion.div}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut', delay: 0.1 }}
            style={{
              border: '1px solid light-dark(rgba(14, 116, 144, 0.15), rgba(45, 212, 191, 0.18))',
              background: 'light-dark(rgba(236, 254, 255, 0.7), rgba(15, 118, 110, 0.12))'
            }}
          >
            <Group justify="space-between" align="center">
              <Stack gap={2}>
                <Text size="sm" fw={700}>Lobby Activity</Text>
                <Text size="xs" c="dimmed">Current status across the global directory</Text>
              </Stack>
              <RingProgress
                size={64}
                thickness={8}
                sections={[
                  { value: lobbyRooms.length > 0 ? (activeRoomCount / lobbyRooms.length) * 100 : 0, color: 'teal' },
                  { value: lobbyRooms.length > 0 ? (inGameRoomCount / lobbyRooms.length) * 100 : 0, color: 'blue' }
                ]}
                label={<Text size="xs" fw={700} ta="center">{lobbyRooms.length}</Text>}
              />
            </Group>
            <Group mt="sm" gap="xs" wrap="wrap">
              <Badge leftSection={<IconUsersGroup size={12} />} variant="light" color="teal">Open: {activeRoomCount}</Badge>
              <Badge leftSection={<IconRocket size={12} />} variant="light" color="blue">In Game: {inGameRoomCount}</Badge>
            </Group>
          </Paper>
        </Stack>

        <Stack gap="md">
            <Paper
            p="md"
            radius="lg"
              component={motion.div}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: 'easeOut', delay: 0.16 }}
            style={{
              border: '1px solid light-dark(rgba(148, 163, 184, 0.3), rgba(100, 116, 139, 0.36))',
              background: 'light-dark(rgba(255, 255, 255, 0.74), rgba(30, 41, 59, 0.42))'
            }}
          >
            <Group justify="space-between" align="center" mb="sm">
              <Text fw={800} size="sm">Global Lobby</Text>
              <Badge variant="dot" color="cyan">Public directory</Badge>
            </Group>
          <ScrollArea h={240} offsetScrollbars>
            <Stack gap="xs">
              {lobbyRooms.length === 0 ? (
                <StatePanel
                  compact
                  variant="empty"
                  title="No active lobbies"
                  message="Rooms will appear here as players create them."
                  icon={<IconWorld size={16} />}
                />
              ) : (
                lobbyRooms.map((entry) => (
                  <Card
                    key={entry.roomId}
                    p="sm"
                    radius="md"
                    withBorder
                      component={motion.div}
                      whileHover={{ y: -3, scale: 1.01 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                    style={{
                      borderColor: 'light-dark(rgba(148, 163, 184, 0.4), rgba(100, 116, 139, 0.5))',
                      background: 'light-dark(rgba(248, 250, 252, 0.92), rgba(15, 23, 42, 0.5))'
                    }}
                  >
                    <Group justify="space-between" align="center">
                      <Stack gap={2}>
                        <Text fw={600}>{entry.roomName}</Text>
                        <Text size="xs" c="dimmed">Code: {entry.roomId} · Host: {entry.hostName}</Text>
                      </Stack>
                      <Group gap={4}>
                        <Badge size="sm" variant="light">{entry.playerCount}/{entry.maxPlayers}</Badge>
                        {entry.isLocked && <Badge size="sm" color="orange" leftSection={<IconLock size={11} />}>Locked</Badge>}
                        {entry.status !== GAME_STATUS.LOBBY && <Badge size="sm" color="grape">In Game</Badge>}
                      </Group>
                    </Group>
                    <Group mt="xs" grow>
                      <Button size="xs" variant="light" disabled={!entry.joinable} onClick={() => { onSelectRoom(entry.roomId); }}>
                        Select
                      </Button>
                      <Button
                        size="xs"
                        leftSection={<IconEye size={12} />}
                        disabled={!entry.allowSpectators}
                        onClick={() => onSpectate(entry.roomId)}
                      >
                        Spectate
                      </Button>
                    </Group>
                  </Card>
                ))
              )}
            </Stack>
          </ScrollArea>
          </Paper>

          <Paper
            p="md"
            radius="lg"
            component={motion.div}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut', delay: 0.22 }}
            style={{
              border: '1px solid light-dark(rgba(56, 189, 248, 0.25), rgba(14, 165, 233, 0.32))',
              background: 'light-dark(rgba(239, 246, 255, 0.7), rgba(3, 105, 161, 0.12))'
            }}
          >
            <Group justify="space-between" align="center" mb="sm">
              <Stack gap={2}>
                <Text fw={800} size="sm">Global Chat</Text>
                <Text size="xs" c="dimmed">Public conversation for everyone browsing the lobby directory</Text>
              </Stack>
              <Badge variant="light" color="cyan">
                {globalChatMessages.length} messages
              </Badge>
            </Group>

            <ScrollArea h={180} offsetScrollbars>
              <Stack gap={4}>
                {globalChatMessages.length === 0 ? (
                    <StatePanel
                      compact
                      variant="info"
                      title="No global chat yet"
                      message="Say hello to everyone browsing the lobby directory."
                      icon={<IconSend size={16} />}
                    />
                ) : (
                  globalChatMessages.map((msg) => (
                    <ChatMessageItem
                      key={msg.id}
                      msg={msg}
                      isSystem={msg.playerId === 'SYSTEM'}
                    />
                  ))
                )}
              </Stack>
            </ScrollArea>

            <Stack gap={4} mt="sm">
              <Group gap="xs" align="flex-end" wrap="nowrap">
                <Textarea
                  placeholder="Message global lobby"
                  value={globalChatInput}
                  onChange={(e) => setGlobalChatInput(e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendGlobalChat();
                    }
                  }}
                  error={chatError}
                  autosize
                  minRows={1}
                  maxRows={4}

                  style={{ flex: 1 }}
                />
                <Tooltip label="Send message" withArrow>
                  <ActionIcon
                    variant="filled"
                    onClick={handleSendGlobalChat}
                    disabled={!globalChatInput.trim() || !!chatError}
                    aria-label="Send global chat message"
                  >
                    <IconSend size={14} />
                  </ActionIcon>
                </Tooltip>
              </Group>
              <Group justify="space-between" align="center" gap="xs">
                <Text size="xs" c="dimmed">Enter to send, Shift+Enter for a new line</Text>
                <Text size="xs" c={globalChatInput.length > CHAT_MESSAGE_MAX_LENGTH ? 'red' : 'dimmed'}>
                  {globalChatInput.length}/{CHAT_MESSAGE_MAX_LENGTH}
                </Text>
              </Group>
              {chatError ? (
                <Text size="xs" c="red" fw={500}>{chatError}</Text>
              ) : null}
            </Stack>
          </Paper>
        </Stack>
      </SimpleGrid>
    </Card>
  );
};
