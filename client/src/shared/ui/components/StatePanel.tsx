import { Group, Loader, Paper, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import type { ReactNode } from 'react';

type StatePanelVariant = 'empty' | 'error' | 'info' | 'loading';

interface StatePanelProps {
  title: string;
  message: string;
  icon?: ReactNode;
  variant?: StatePanelVariant;
  compact?: boolean;
  actions?: ReactNode;
}

const VARIANT_STYLES: Record<StatePanelVariant, { color: string; background: string }> = {
  empty: {
    color: 'blue',
    background: 'light-dark(rgba(239, 246, 255, 0.86), rgba(30, 41, 59, 0.52))',
  },
  info: {
    color: 'cyan',
    background: 'light-dark(rgba(236, 254, 255, 0.88), rgba(8, 47, 73, 0.45))',
  },
  error: {
    color: 'red',
    background: 'light-dark(rgba(254, 242, 242, 0.94), rgba(69, 10, 10, 0.42))',
  },
  loading: {
    color: 'indigo',
    background: 'light-dark(rgba(244, 243, 255, 0.88), rgba(30, 27, 75, 0.42))',
  },
};

export function StatePanel({
  title,
  message,
  icon,
  variant = 'empty',
  compact = false,
  actions,
}: StatePanelProps) {
  const palette = VARIANT_STYLES[variant];

  return (
    <Paper
      withBorder
      shadow="sm"
      radius="lg"
      p={compact ? 'md' : 'xl'}
      style={{
        background: palette.background,
        borderColor: 'light-dark(rgba(148, 163, 184, 0.28), rgba(148, 163, 184, 0.22))',
      }}
    >
      <Stack align="center" ta="center" gap={compact ? 'xs' : 'sm'}>
        <ThemeIcon size={compact ? 'lg' : 'xl'} radius="xl" variant="light" color={palette.color}>
          {variant === 'loading' ? <Loader size="sm" /> : icon}
        </ThemeIcon>
        <Stack gap={2} align="center" ta="center">
          <Title order={compact ? 5 : 3}>{title}</Title>
          <Text size={compact ? 'xs' : 'sm'} c="dimmed" maw={compact ? 320 : 420}>
            {message}
          </Text>
        </Stack>
        {actions ? <Group justify="center" gap="xs">{actions}</Group> : null}
      </Stack>
    </Paper>
  );
}