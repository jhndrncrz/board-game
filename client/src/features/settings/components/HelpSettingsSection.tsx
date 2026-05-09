import { Accordion, Stack, Text } from '@mantine/core';
import { IconHelpCircle } from '@tabler/icons-react';

export function HelpSettingsSection() {
  return (
    <Accordion.Item value="help">
      <Accordion.Control icon={<IconHelpCircle size={16} />}>How to Play</Accordion.Control>
      <Accordion.Panel>
        <Stack gap="xs">
          <Text size="sm" fw={600}>Quick Guide</Text>
          <Text size="sm" c="dimmed">1. Build your economy by balancing Natural, Population, and Technology resources.</Text>
          <Text size="sm" c="dimmed">2. Coordinate with teammates and complete SDG milestones before stability reaches zero.</Text>
          <Text size="sm" c="dimmed">3. Use Main Action and Quick Window phases wisely, then expect world events at round end.</Text>
        </Stack>
      </Accordion.Panel>
    </Accordion.Item>
  );
}
