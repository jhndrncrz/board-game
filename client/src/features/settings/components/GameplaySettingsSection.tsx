import { Accordion, Group, Stack, Switch, Text, SegmentedControl } from '@mantine/core';
import { IconRun } from '@tabler/icons-react';

interface GameplaySettingsSectionProps {
  animationsEnabled: boolean;
  reduceMotion: boolean;
  highContrastMode: boolean;
  uiDensity: 'compact' | 'comfortable';
  showShortcuts: boolean;
  onAnimationsToggle: (next: boolean) => void;
  onReduceMotionToggle: (next: boolean) => void;
  onHighContrastToggle: (next: boolean) => void;
  onUIDensityChange: (next: 'compact' | 'comfortable') => void;
  onShowShortcutsToggle: (next: boolean) => void;
}

export function GameplaySettingsSection({
  animationsEnabled,
  reduceMotion,
  highContrastMode,
  uiDensity,
  showShortcuts,
  onAnimationsToggle,
  onReduceMotionToggle,
  onHighContrastToggle,
  onUIDensityChange,
  onShowShortcutsToggle,
}: GameplaySettingsSectionProps) {
  return (
    <Accordion.Item value="gameplay">
      <Accordion.Control icon={<IconRun size={16} />}>Gameplay</Accordion.Control>
      <Accordion.Panel>
        <Stack gap="sm">
          <Group justify="space-between">
            <Text size="sm">Animations</Text>
            <Switch
              checked={animationsEnabled}
              onChange={event => onAnimationsToggle(event.currentTarget.checked)}
            />
          </Group>
          <Group justify="space-between">
            <Text size="sm">Reduce Motion</Text>
            <Switch
              checked={reduceMotion}
              onChange={event => onReduceMotionToggle(event.currentTarget.checked)}
            />
          </Group>
          <Group justify="space-between">
            <Text size="sm">High Contrast Mode</Text>
            <Switch
              checked={highContrastMode}
              onChange={event => onHighContrastToggle(event.currentTarget.checked)}
            />
          </Group>
          <Group justify="space-between">
            <Text size="sm">Keyboard Shortcuts</Text>
            <Switch
              checked={showShortcuts}
              onChange={event => onShowShortcutsToggle(event.currentTarget.checked)}
            />
          </Group>
          <Group justify="space-between">
            <Text size="sm">UI Density</Text>
            <SegmentedControl
              size="xs"
              value={uiDensity}
              onChange={(val) => onUIDensityChange(val as 'compact' | 'comfortable')}
              data={[
                { label: 'Compact', value: 'compact' },
                { label: 'Standard', value: 'comfortable' },
              ]}
            />
          </Group>
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}
