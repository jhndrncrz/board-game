import {
  Accordion,
  Alert,
  Button,
  Divider,
  Group,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import type { MantineColorScheme } from '@mantine/core';
import {
  IconArrowBackUp,
  IconMoon,
  IconPlayerPause,
  IconSun,
} from '@tabler/icons-react';
import { useState, useEffect } from 'react';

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

interface SystemSettingsSectionProps {
  colorScheme: MantineColorScheme;
  defaultUsername: string;
  setDefaultUsername: (name: string) => void;
  onThemeToggle: (next: boolean) => void;
  onSaveDefaultUsername: () => void;
  inGame: boolean;
  onClose: () => void;
  onLeaveGame?: () => void;
  onReturnToMenu?: () => void;
}

export function SystemSettingsSection({
  colorScheme,
  defaultUsername,
  setDefaultUsername,
  onThemeToggle,
  onSaveDefaultUsername,
  inGame,
  onClose,
  onLeaveGame,
  onReturnToMenu,
}: SystemSettingsSectionProps) {
  const [usernameError, setUsernameError] = useState<string | undefined>();
  const [hasChanges, setHasChanges] = useState(false);

  // Validate username when it changes
  useEffect(() => {
    if (defaultUsername.length === 0) {
      setUsernameError(undefined);
      return;
    }

    const validation = validateUsername(defaultUsername);
    setUsernameError(validation.isValid ? undefined : validation.error);
  }, [defaultUsername]);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDefaultUsername(e.currentTarget.value);
    setHasChanges(true);
  };

  const handleSaveUsername = () => {
    const validation = validateUsername(defaultUsername);
    if (!validation.isValid) {
      setUsernameError(validation.error);
      return;
    }
    onSaveDefaultUsername();
    setHasChanges(false);
  };

  return (
    <Accordion.Item value="system">
      <Accordion.Control icon={colorScheme === 'dark' ? <IconMoon size={16} /> : <IconSun size={16} />}>
        System
      </Accordion.Control>
      <Accordion.Panel>
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm">Dark Theme</Text>
            <Switch
              checked={colorScheme === 'dark'}
              onChange={event => onThemeToggle(event.currentTarget.checked)}
            />
          </Group>

          <TextInput
            label="Default Username"
            placeholder="Enter preferred display name (2-30 characters)"
            value={defaultUsername}
            maxLength={USERNAME_MAX_LENGTH}
            onChange={handleUsernameChange}
            onBlur={handleSaveUsername}
            error={usernameError}
            description={!usernameError && hasChanges ? 'Unsaved changes' : usernameError ? undefined : 'Required before joining games'}
            rightSection={hasChanges && !usernameError ? <Text size="xs" c="orange">●</Text> : undefined}
          />
          <Group justify="flex-end">
            <Button 
              size="xs" 
              variant="light" 
              onClick={handleSaveUsername}
              disabled={!hasChanges || !!usernameError}
              color={usernameError ? 'red' : 'blue'}
            >
              Save Username
            </Button>
          </Group>

          {inGame ? (
            <>
              <Divider />
              <Alert color="yellow" variant="light" title="Session Controls">
                Leaving an active match is treated as surrender. Returning to menu will also clear your local in-game view.
              </Alert>
              <Group grow>
                <Button variant="light" leftSection={<IconArrowBackUp size={16} />} onClick={onClose}>
                  Resume Game
                </Button>
                <Button variant="light" color="orange" onClick={onLeaveGame}>
                  Surrender Match
                </Button>
                <Button color="red" onClick={onReturnToMenu} leftSection={<IconPlayerPause size={16} />}>
                  Return to Menu
                </Button>
              </Group>
            </>
          ) : null}
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}
