import { Alert, Button, Modal, Stack, Text, TextInput } from '@mantine/core';
import { useEffect, useState } from 'react';
import { HallOfFame } from './HallOfFame';
import { SettingsModal } from '../../settings';
import { TutorialModal } from './TutorialModal';
import { profileManager, notify } from '../../../utils';
import { IconInfoCircle } from '@tabler/icons-react';

const ROOM_CODE_MIN_LENGTH = 3;
const ROOM_CODE_MAX_LENGTH = 20;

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

interface MainMenuModalsProps {
  settingsOpened: boolean;
  tutorialOpened: boolean;
  hallOfFameOpened: boolean;
  joinRoomOpened: boolean;
  closeSettings: () => void;
  closeTutorial: () => void;
  closeHallOfFame: () => void;
  closeJoinRoom: () => void;
  onJoinRoom: (roomId: string) => void;
}

function JoinRoomModal({ opened, onClose, onJoinRoom }: { opened: boolean; onClose: () => void; onJoinRoom: (roomId: string) => void }) {
  const [roomId, setRoomId] = useState('');
  const [roomError, setRoomError] = useState<string | undefined>();
  const playerName = profileManager.getName();

  useEffect(() => {
    if (!opened) {
      setRoomId('');
      setRoomError(undefined);
    }
  }, [opened]);

  useEffect(() => {
    if (roomId.length === 0) {
      setRoomError(undefined);
      return;
    }

    const validation = validateRoomCode(roomId);
    setRoomError(validation.isValid ? undefined : validation.error);
  }, [roomId]);

  const handleJoinRoom = () => {
    const trimmedRoomId = roomId.trim();
    if (!playerName.trim()) {
      notify.usernameRequired();
      return;
    }
    if (!trimmedRoomId) {
      notify.roomCodeRequired();
      return;
    }

    const validation = validateRoomCode(trimmedRoomId);
    if (!validation.isValid) {
      setRoomError(validation.error);
      notify.invalidRoomCode(validation.error);
      return;
    }

    onJoinRoom(trimmedRoomId);
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Join Room" centered>
      <Stack gap="sm">
        <Alert variant="light" color={playerName.trim() ? 'blue' : 'orange'} icon={<IconInfoCircle size={16} />}>
          <Text size="sm">
            {playerName.trim()
              ? `Joining as ${playerName}. Username changes live in Settings.`
              : 'Set your username in Settings before joining a room.'}
          </Text>
        </Alert>
        <TextInput
          label="Room Code"
          placeholder="Enter the game code"
          value={roomId}
          onChange={(event) => setRoomId(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleJoinRoom();
            }
          }}
          error={roomError}
          description={!roomError ? '3-20 letters, numbers, or hyphens' : undefined}
          autoFocus
        />
        <Button onClick={handleJoinRoom} disabled={!playerName.trim() || !roomId.trim() || !!roomError}>
          Join Room
        </Button>
      </Stack>
    </Modal>
  );
}

export function MainMenuModals({
  settingsOpened,
  tutorialOpened,
  hallOfFameOpened,
  joinRoomOpened,
  closeSettings,
  closeTutorial,
  closeHallOfFame,
  closeJoinRoom,
  onJoinRoom,
}: MainMenuModalsProps) {
  return (
    <>
      <SettingsModal opened={settingsOpened} onClose={closeSettings} />
      <TutorialModal opened={tutorialOpened} onClose={closeTutorial} />
      <HallOfFame opened={hallOfFameOpened} onClose={closeHallOfFame} />
      <JoinRoomModal opened={joinRoomOpened} onClose={closeJoinRoom} onJoinRoom={onJoinRoom} />
    </>
  );
}
