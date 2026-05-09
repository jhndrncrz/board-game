import { Accordion, Badge, Group, Slider, Stack, Switch, Text } from '@mantine/core';
import { IconVolume } from '@tabler/icons-react';

interface AudioSettingsSectionProps {
  masterVolume: number;
  musicVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onMasterVolumeChange: (val: number) => void;
  onMusicVolumeChange: (val: number) => void;
  onMusicToggle: (next: boolean) => void;
  onSfxToggle: (next: boolean) => void;
}

export function AudioSettingsSection({
  masterVolume,
  musicVolume,
  musicEnabled,
  sfxEnabled,
  onMasterVolumeChange,
  onMusicVolumeChange,
  onMusicToggle,
  onSfxToggle,
}: AudioSettingsSectionProps) {
  return (
    <Accordion.Item value="audio">
      <Accordion.Control icon={<IconVolume size={16} />}>Audio</Accordion.Control>
      <Accordion.Panel>
        <Stack gap="md">
          <Group justify="space-between">
            <Text size="sm" fw={600}>Master Volume</Text>
            <Badge variant="light">{Math.round(masterVolume)}%</Badge>
          </Group>
          <Slider value={masterVolume} onChange={onMasterVolumeChange} min={0} max={100} step={1} />

          <Group justify="space-between">
            <Text size="sm" fw={600}>Music Volume</Text>
            <Badge variant="light">{Math.round(musicVolume)}%</Badge>
          </Group>
          <Slider
            value={musicVolume}
            onChange={onMusicVolumeChange}
            min={0}
            max={100}
            step={1}
            disabled={!musicEnabled}
          />

          <Group justify="space-between">
            <Text size="sm">Music Enabled</Text>
            <Switch checked={musicEnabled} onChange={event => onMusicToggle(event.currentTarget.checked)} />
          </Group>
          <Group justify="space-between">
            <Text size="sm">SFX Enabled</Text>
            <Switch checked={sfxEnabled} onChange={event => onSfxToggle(event.currentTarget.checked)} />
          </Group>
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}
