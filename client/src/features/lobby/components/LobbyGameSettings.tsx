import { Card, Group, Stack, Text, NumberInput, Box, Slider, Divider, ColorInput, Button, Switch, PasswordInput, TextInput, Select, Alert } from '@mantine/core';
import { useState, useEffect, useRef } from 'react';
import { IconSettings, IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { GameState, ClientAction, LobbyRoomSummary, GameConfig } from '@board-game/shared';
import { StatePanel } from '../../../shared/ui';
import { LobbyDeckPreview } from './LobbyDeckPreview';

const CONFIG_DEBOUNCE_MS = 300;
const PROFILE_DEBOUNCE_MS = 300;
const ROOM_NAME_MAX_LENGTH = 50;
const PASSWORD_MIN_LENGTH = 4;
const PASSWORD_MAX_LENGTH = 32;

const CONFIG_LIMITS: Record<'boardRadius' | 'startingStability' | 'victoryThresholdBase' | 'sdgMilestonesRequired', { min: number; max: number; label: string }> = {
  boardRadius: { min: 2, max: 6, label: 'Board Radius' },
  startingStability: { min: 1, max: 8, label: 'Starting Stability' },
  victoryThresholdBase: { min: 1, max: 20, label: 'Victory Base AP' },
  sdgMilestonesRequired: { min: 1, max: 6, label: 'Goal Milestones' },
};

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

function validateNumberInRange(
  value: number | string | undefined,
  min: number,
  max: number,
  fieldName: string,
) {
  if (value === null || value === undefined || value === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const parsed = typeof value === 'string' ? Number(value) : value;

  if (!Number.isFinite(parsed)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }

  if (parsed < min) {
    return { isValid: false, error: `${fieldName} must be at least ${min}` };
  }

  if (parsed > max) {
    return { isValid: false, error: `${fieldName} cannot exceed ${max}` };
  }

  return { isValid: true };
}

function validateHexColor(value: string | undefined) {
  if (!value) {
    return { isValid: false, error: 'Color is required' };
  }

  if (!/^#[0-9A-F]{6}$/i.test(value)) {
    return { isValid: false, error: 'Invalid color format. Use hex color (e.g., #FF0000)' };
  }

  return { isValid: true };
}

interface LobbyGameSettingsProps {
  gameState: GameState;
  isHost: boolean;
  socketId: string;
  roomSummary?: LobbyRoomSummary;
  dispatchAction: (action: ClientAction) => void;
  handleUpdateProfile: (profile: any) => void;
  handleToggleReady: () => void;
}

export const LobbyGameSettings = ({ 
  gameState, 
  isHost, 
  socketId,
  roomSummary,
  dispatchAction, 
  handleUpdateProfile, 
  handleToggleReady 
}: LobbyGameSettingsProps) => {
  const [privacyRoomName, setPrivacyRoomName] = useState(roomSummary?.roomName || '');
  const [privacyPassword, setPrivacyPassword] = useState('');
  const [profileColor, setProfileColor] = useState(gameState.players[socketId]?.color || '#3B82F6');
  const [localConfig, setLocalConfig] = useState<{
    boardRadius: number;
    startingStability: number;
    victoryThresholdBase: number;
    sdgMilestonesRequired: number;
    deckMode: NonNullable<GameConfig['deckMode']>;
  }>(() => ({
    boardRadius: gameState.config?.boardRadius ?? 3,
    startingStability: gameState.config?.startingStability ?? 5,
    victoryThresholdBase: gameState.config?.victoryThresholdBase ?? 22,
    sdgMilestonesRequired: gameState.config?.sdgMilestonesRequired ?? 3,
    deckMode: gameState.config?.deckMode ?? 'Standard',
  }));

  // Validation states
  const [privacyRoomNameError, setPrivacyRoomNameError] = useState<string | undefined>();
  const [privacyPasswordError, setPrivacyPasswordError] = useState<string | undefined>();
  const [colorError, setColorError] = useState<string | undefined>();
  const [configErrors, setConfigErrors] = useState<Partial<Record<'boardRadius' | 'startingStability' | 'victoryThresholdBase' | 'sdgMilestonesRequired', string>>>({});

  const pendingConfigRef = useRef<Partial<GameConfig>>({});
  const configDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastServerColorRef = useRef(gameState.players[socketId]?.color);

  const validateAndNormalizeConfigField = (
    field: keyof typeof CONFIG_LIMITS,
    value: number | string | undefined,
  ) => {
    const { min, max, label } = CONFIG_LIMITS[field];
    const validation = validateNumberInRange(value, min, max, label);

    if (!validation.isValid) {
      return {
        isValid: false,
        error: validation.error,
      };
    }

    const normalized = Math.round(typeof value === 'string' ? Number(value) : (value as number));
    return {
      isValid: true,
      normalized,
    };
  };

  const queueConfigUpdate = (partialConfig: Partial<GameConfig>) => {
    pendingConfigRef.current = { ...pendingConfigRef.current, ...partialConfig };

    if (configDebounceRef.current) {
      clearTimeout(configDebounceRef.current);
    }

    configDebounceRef.current = setTimeout(() => {
      if (!isHost) {
        pendingConfigRef.current = {};
        return;
      }

      if (Object.keys(pendingConfigRef.current).length > 0) {
        dispatchAction({ type: 'UPDATE_CONFIG', config: pendingConfigRef.current });
      }
      pendingConfigRef.current = {};
      configDebounceRef.current = null;
    }, CONFIG_DEBOUNCE_MS);
  };

  const handleNumericConfigChange = (
    field: keyof typeof CONFIG_LIMITS,
    value: number | string | undefined,
  ) => {
    if (!isHost) return;

    const validation = validateAndNormalizeConfigField(field, value);
    if (!validation.isValid) {
      setConfigErrors((prev) => ({ ...prev, [field]: validation.error }));
      return;
    }

    setConfigErrors((prev) => ({ ...prev, [field]: undefined }));
    setLocalConfig((prev) => ({ ...prev, [field]: validation.normalized! }));
    queueConfigUpdate({ [field]: validation.normalized } as Partial<GameConfig>);
  };

  const handleDeckModeChange = (value: string | null) => {
    if (!isHost || !value) return;

    if (!['Sprint', 'Standard', 'Full'].includes(value)) {
      return;
    }

    setLocalConfig((prev) => ({ ...prev, deckMode: value as NonNullable<GameConfig['deckMode']> }));
    queueConfigUpdate({ deckMode: value as GameConfig['deckMode'] });
  };

  useEffect(() => {
    setLocalConfig({
      boardRadius: gameState.config.boardRadius,
      startingStability: gameState.config.startingStability,
      victoryThresholdBase: gameState.config.victoryThresholdBase,
      sdgMilestonesRequired: gameState.config.sdgMilestonesRequired,
      deckMode: gameState.config.deckMode || 'Standard',
    });
  }, [
    gameState.config.boardRadius,
    gameState.config.startingStability,
    gameState.config.victoryThresholdBase,
    gameState.config.sdgMilestonesRequired,
    gameState.config.deckMode,
  ]);

  useEffect(() => {
    const serverColor = gameState.players[socketId]?.color;
    if (!serverColor) {
      return;
    }

    if (serverColor !== lastServerColorRef.current) {
      setProfileColor(serverColor);
      lastServerColorRef.current = serverColor;
    }
  }, [gameState.players, socketId]);

  useEffect(() => {
    return () => {
      if (configDebounceRef.current) {
        clearTimeout(configDebounceRef.current);
      }
      if (profileDebounceRef.current) {
        clearTimeout(profileDebounceRef.current);
      }
    };
  }, []);

  // Validate room name changes
  useEffect(() => {
    if (privacyRoomName.length === 0) {
      setPrivacyRoomNameError(undefined);
      return;
    }
    const validation = validateRoomName(privacyRoomName);
    setPrivacyRoomNameError(validation.isValid ? undefined : validation.error);
  }, [privacyRoomName]);

  // Validate password changes
  useEffect(() => {
    if (privacyPassword.length === 0) {
      setPrivacyPasswordError(undefined);
      return;
    }
    const validation = validatePassword(privacyPassword);
    setPrivacyPasswordError(validation.isValid ? undefined : validation.error);
  }, [privacyPassword]);

  const handleSaveRoomName = () => {
    if (!isHost) return;
    const validation = validateRoomName(privacyRoomName);
    if (!validation.isValid && privacyRoomName.length > 0) {
      setPrivacyRoomNameError(validation.error);
      return;
    }
    dispatchAction({ type: 'SET_ROOM_PRIVACY', roomName: privacyRoomName.trim() || undefined });
  };

  const handleSavePassword = () => {
    if (!isHost || !privacyPassword.trim()) return;
    const validation = validatePassword(privacyPassword);
    if (!validation.isValid) {
      setPrivacyPasswordError(validation.error);
      return;
    }
    dispatchAction({ type: 'SET_ROOM_PRIVACY', password: privacyPassword.trim(), isLocked: true });
    setPrivacyPassword('');
    setPrivacyPasswordError(undefined);
  };

  const handleColorChange = (color: string) => {
    setProfileColor(color);

    if (profileDebounceRef.current) {
      clearTimeout(profileDebounceRef.current);
    }

    profileDebounceRef.current = setTimeout(() => {
      const validation = validateHexColor(color);
      if (!validation.isValid) {
        profileDebounceRef.current = null;
        return;
      }

      setColorError(undefined);
      handleUpdateProfile({ color });
      profileDebounceRef.current = null;
    }, PROFILE_DEBOUNCE_MS);
  };

  const handleColorBlur = () => {
    if (profileDebounceRef.current) {
      clearTimeout(profileDebounceRef.current);
      profileDebounceRef.current = null;
    }

    const validation = validateHexColor(profileColor);
    setColorError(validation.isValid ? undefined : validation.error);

    if (!validation.isValid) {
      return;
    }

    handleUpdateProfile({ color: profileColor });
  };

  if (!gameState.config) {
    return (
      <Card p="md">
        <StatePanel
          compact
          variant="loading"
          title="Loading settings"
          message="Waiting for the latest lobby configuration from the server."
          icon={<IconRefresh size={16} />}
        />
      </Card>
    );
  }

  return (
    <Card p="md">
      <Group mb="sm" gap="xs">
        <IconSettings size={16} color="var(--mantine-color-gameBlue-6)" />
        <Text size="sm" fw={700} tt="uppercase" c="dimmed">
          {isHost ? 'Game Settings' : 'Game Settings (Host Only)'}
        </Text>
      </Group>

      <Stack gap="lg">
        <Box>
          <Text size="xs" fw={700} mb={4}>Board Radius: {localConfig.boardRadius}</Text>
          <Slider
            value={localConfig.boardRadius}
            onChange={(v) => handleNumericConfigChange('boardRadius', v)}
            min={2} max={6} step={1}
            disabled={!isHost}
            label={null}
          />
          {configErrors.boardRadius && (
            <Text size="xs" c="red" mt={4}>{configErrors.boardRadius}</Text>
          )}
        </Box>
        <Box>
          <Text size="xs" fw={700} mb={4}>Starting Stability: {localConfig.startingStability}</Text>
          <Slider
            value={localConfig.startingStability}
            onChange={(v) => handleNumericConfigChange('startingStability', v)}
            min={1} max={8} step={1}
            disabled={!isHost}
            color="green"
          />
          {configErrors.startingStability && (
            <Text size="xs" c="red" mt={4}>{configErrors.startingStability}</Text>
          )}
        </Box>
        <Group grow>
          <NumberInput
            id="config-victory-base"
            label="Victory Base AP"
            value={localConfig.victoryThresholdBase}
            onChange={(v) => handleNumericConfigChange('victoryThresholdBase', v as number | string | undefined)}
            size="xs"
            disabled={!isHost}
            min={1}
            max={20}
            description="Points needed to win"
            error={configErrors.victoryThresholdBase}
          />
          <NumberInput
            id="config-milestones"
            label="Goal Milestones"
            value={localConfig.sdgMilestonesRequired}
            onChange={(v) => handleNumericConfigChange('sdgMilestonesRequired', v as number | string | undefined)}
            min={1} max={6}
            size="xs"
            disabled={!isHost}
            description="SDG goals required"
            error={configErrors.sdgMilestonesRequired}
          />
        </Group>

        <Select
          id="config-deck-mode"
          label="Deck Mode"
          data={[
            { value: 'Sprint', label: 'Sprint (54 cards)' },
            { value: 'Standard', label: 'Standard (72 cards)' },
            { value: 'Full', label: 'Full Prototype (100 cards)' },
          ]}
          description="Host chooses the card mix and match length profile."
          value={localConfig.deckMode}
          onChange={handleDeckModeChange}
          size="xs"
          disabled={!isHost}
        />

        <LobbyDeckPreview selectedMode={localConfig.deckMode} />

        <Divider label="Your Profile" labelPosition="center" />
        
        <Group grow align="flex-end">
          <ColorInput
            label="Your Color"
            size="xs"
            value={profileColor}
            onChange={handleColorChange}
            onBlur={handleColorBlur}
            error={colorError}
            description={!colorError ? 'Choose your faction color' : undefined}
          />
          <Button 
            size="xs" 
            variant={gameState.players[socketId]?.isReady ? 'outline' : 'filled'}
            onClick={handleToggleReady} 
            color={gameState.players[socketId]?.isReady ? 'red' : 'green'}
            disabled={!!colorError}
          >
            {gameState.players[socketId]?.isReady ? 'Set Not Ready' : 'Set Ready'}
          </Button>
        </Group>

        <Divider label="Lobby Privacy" labelPosition="center" />
        <Stack gap="xs">
          <TextInput
            label="Lobby Name"
            value={privacyRoomName}
            disabled={!isHost}
            onChange={(e) => setPrivacyRoomName(e.currentTarget.value)}
            onBlur={handleSaveRoomName}
            error={privacyRoomNameError}
            description={!privacyRoomNameError ? 'Max 50 characters (optional)' : undefined}
          />
          <Group grow>
            <Switch
              label="Locked"
              checked={!!roomSummary?.isLocked}
              disabled={!isHost}
              onChange={(e) => {
                if (!isHost) return;
                dispatchAction({ type: 'SET_ROOM_PRIVACY', isLocked: e.currentTarget.checked });
              }}
              description="Require password to join"
            />
            <Switch
              label="Allow Spectators"
              checked={roomSummary?.allowSpectators ?? true}
              disabled={!isHost}
              onChange={(e) => {
                if (!isHost) return;
                dispatchAction({ type: 'SET_ROOM_PRIVACY', allowSpectators: e.currentTarget.checked });
              }}
              description="Non-players can watch"
            />
          </Group>
          <PasswordInput
            label="Set / Change Password"
            placeholder="Leave blank to keep current"
            value={privacyPassword}
            disabled={!isHost}
            onChange={(e) => setPrivacyPassword(e.currentTarget.value)}
            error={privacyPasswordError}
            description={!privacyPasswordError ? '4-32 characters (optional)' : undefined}
          />
          <Button
            size="xs"
            variant="light"
            disabled={!isHost || !privacyPassword.trim() || !!privacyPasswordError}
            onClick={handleSavePassword}
          >
            Save Password
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};
