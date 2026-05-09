import { Box } from '@mantine/core';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { BackgroundParticles } from './BackgroundParticles';

interface MainMenuSceneProps {
  children: ReactNode;
}

export function MainMenuScene({ children }: MainMenuSceneProps) {
  return (
    <Box
      style={{
        width: '100%',
        minHeight: '100dvh',
        background:
          'radial-gradient(circle at 15% 20%, light-dark(var(--mantine-color-blue-0), var(--mantine-color-dark-7)) 0%, transparent 45%), radial-gradient(circle at 85% 80%, light-dark(var(--mantine-color-cyan-0), var(--mantine-color-dark-8)) 0%, transparent 38%), linear-gradient(160deg, light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8)) 0%, light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-9)) 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <BackgroundParticles />

      <Box
        component={motion.div}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 10, repeat: Infinity }}
        style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '40vw',
          height: '40vw',
          borderRadius: '50%',
          background: 'var(--mantine-color-blue-5)',
          filter: 'blur(100px)',
          opacity: 0.12,
          pointerEvents: 'none',
        }}
      />
      <Box
        component={motion.div}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.1, 0.15, 0.1],
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
        style={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: '30vw',
          height: '30vw',
          borderRadius: '50%',
          background: 'var(--mantine-color-cyan-6)',
          filter: 'blur(120px)',
          opacity: 0.1,
          pointerEvents: 'none',
        }}
      />

      {children}
    </Box>
  );
}
