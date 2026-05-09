import { Stack, Title, Text, Box } from '@mantine/core';
import { motion } from 'framer-motion';
import React from 'react';
import { BRANDING } from '../../../constants/branding';

export const MenuBranding = () => {
  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, type: 'spring' }}
    >
      <Stack gap="sm" align="center">
        <Text
          size="xs"
          fw={700}
          c="dimmed"
          style={{ letterSpacing: '0.28em', textTransform: 'uppercase' }}
        >
          {BRANDING.SERIES_TITLE}
        </Text>

        <Box
          px={{ base: 'md', sm: 'xl' }}
          py="sm"
          style={{
            borderRadius: '1rem',
            border: '1px solid light-dark(rgba(56, 189, 248, 0.26), rgba(125, 211, 252, 0.2))',
            background:
              'linear-gradient(140deg, light-dark(rgba(255, 255, 255, 0.82), rgba(15, 23, 42, 0.62)) 0%, light-dark(rgba(241, 245, 249, 0.68), rgba(30, 41, 59, 0.48)) 100%)',
            boxShadow: '0 16px 40px rgba(15, 23, 42, 0.2)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <Title
            order={1}
            style={{
              fontSize: 'clamp(2.15rem, 6vw, 4.25rem)',
              fontWeight: 900,
              textAlign: 'center',
              letterSpacing: '-1.2px',
              lineHeight: 1,
              textTransform: 'uppercase',
              background:
                'linear-gradient(130deg, var(--mantine-color-blue-7) 0%, var(--mantine-color-cyan-5) 46%, var(--mantine-color-gameTeal-8) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            {BRANDING.GAME_TITLE}
          </Title>
        </Box>

        <Text
          size="sm"
          ta="center"
          c="dimmed"
          style={{ letterSpacing: '0.18em', textTransform: 'uppercase' }}
        >
          {BRANDING.SUB_TITLE}
        </Text>
      </Stack>
    </motion.div>
  );
};
