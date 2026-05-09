import { Center, Stack, Text } from '@mantine/core';
import React from 'react';

interface LaunchCountdownProps {
  countdown: number;
}

export const LaunchCountdown = ({ countdown }: LaunchCountdownProps) => {
  if (countdown <= 0) return null;

  return (
    <Center style={{ width: '100%', height: '100dvh', background: 'var(--mantine-color-body)', zIndex: 9999, position: 'fixed', top: 0, left: 0 }}>
      <Stack align="center">
        <Text size="xl" fw={900} c="dimmed" tt="uppercase" style={{ letterSpacing: 2 }}>Launching Sequence</Text>
        <Text className="countdown-animate" style={{ fontSize: 'clamp(4rem, 22vw, 10rem)', fontWeight: 900, color: 'var(--mantine-color-text)' }}>
          {countdown}
        </Text>
      </Stack>
    </Center>
  );
};
