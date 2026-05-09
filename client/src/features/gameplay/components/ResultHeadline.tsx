import { Stack, Title, Text } from '@mantine/core';
import { motion } from 'framer-motion';
import { IconTrophy, IconAlertTriangle } from '@tabler/icons-react';
import React from 'react';

interface ResultHeadlineProps {
  isVictory: boolean;
  reason: string;
}

export const ResultHeadline = ({ isVictory, reason }: ResultHeadlineProps) => {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 20 }}
    >
      <Stack align="center" gap="xs">
        {isVictory ? (
          <>
            <IconTrophy size={120} color="var(--mantine-color-yellow-filled)" />
            <Title 
              order={1} 
              style={{ 
                fontSize: '5rem', 
                fontWeight: 900, 
                color: 'light-dark(var(--mantine-color-yellow-filled), #fff)', 
                textShadow: '0 0 30px var(--mantine-color-yellow-light-color)' 
              }}
            >
              VICTORY
            </Title>
          </>
        ) : (
          <>
            <IconAlertTriangle size={120} color="var(--mantine-color-red-filled)" />
            <Title 
              order={1} 
              style={{ 
                fontSize: '5rem', 
                fontWeight: 900, 
                color: 'light-dark(var(--mantine-color-red-filled), #fff)', 
                textShadow: '0 0 30px var(--mantine-color-red-light-color)' 
              }}
            >
              GLOBAL COLLAPSE
            </Title>
          </>
        )}
        <Text size="xl" ta="center" c="dimmed" fw={700} tt="uppercase" style={{ letterSpacing: 6 }}>{reason}</Text>
      </Stack>
    </motion.div>
  );
};
