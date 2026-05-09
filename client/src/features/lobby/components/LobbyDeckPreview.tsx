import { Badge, Box, Group, Paper, SimpleGrid, Stack, Text } from '@mantine/core';

type DeckModeProfile = {
  value: 'Sprint' | 'Standard' | 'Full';
  label: string;
  total: number;
  policies: number;
  actions: number;
  quicks: number;
  description: string;
};

const MODE_PROFILES: DeckModeProfile[] = [
  {
    value: 'Sprint',
    label: 'Sprint',
    total: 54,
    policies: 20,
    actions: 20,
    quicks: 14,
    description: 'Faster games with a tighter draw pool and earlier pressure on the table.',
  },
  {
    value: 'Standard',
    label: 'Standard',
    total: 72,
    policies: 27,
    actions: 25,
    quicks: 20,
    description: 'The recommended default mix for first playtests and public demos.',
  },
  {
    value: 'Full',
    label: 'Full Prototype',
    total: 100,
    policies: 38,
    actions: 34,
    quicks: 28,
    description: 'A longer, more chaotic build with the widest mix of cards.',
  },
];

interface LobbyDeckPreviewProps {
  selectedMode: DeckModeProfile['value'];
}

export const LobbyDeckPreview = ({ selectedMode }: LobbyDeckPreviewProps) => {
  return (
    <Stack gap="xs">
      <Box>
        <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb={4}>
          Deck Builder Preview
        </Text>
        <Text size="sm" c="dimmed">
          Standard is the recommended starting point. These profiles define the deck size and card mix the server shuffles for each match.
        </Text>
      </Box>

      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xs">
        {MODE_PROFILES.map((profile) => {
          const isSelected = profile.value === selectedMode;

          return (
            <Paper
              key={profile.value}
              data-testid={`deck-mode-profile-${profile.value}`}
              p="sm"
              radius="md"
              withBorder
              style={{
                borderColor: isSelected ? 'var(--mantine-color-blue-5)' : 'var(--mantine-color-default-border)',
                background: isSelected
                  ? 'linear-gradient(180deg, rgba(59, 130, 246, 0.14), rgba(59, 130, 246, 0.06))'
                  : 'var(--mantine-color-body)',
              }}
            >
              <Stack gap={6}>
                <Group justify="space-between" align="center">
                  <Text size="sm" fw={700}>
                    {profile.label}
                  </Text>
                  {isSelected && (
                    <Badge size="sm" variant="light" color="blue" data-testid="deck-mode-selected-badge">
                      Selected
                    </Badge>
                  )}
                </Group>

                <Text size="xs" c="dimmed">
                  {profile.description}
                </Text>

                <Group gap="xs" wrap="wrap">
                  <Badge variant="light">{profile.total} cards</Badge>
                  <Badge variant="light" color="cyan">{profile.policies} policy</Badge>
                  <Badge variant="light" color="green">{profile.actions} action</Badge>
                  <Badge variant="light" color="violet">{profile.quicks} quick</Badge>
                </Group>
              </Stack>
            </Paper>
          );
        })}
      </SimpleGrid>
    </Stack>
  );
};