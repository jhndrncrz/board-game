import { Center, Stack, Divider, Box } from '@mantine/core';
import { Variants, motion } from 'framer-motion';
import { Card } from '@mantine/core';
import { AnimatedButton } from '../../../shared/ui';
import { ResultHeadline } from './ResultHeadline';
import { ResultStatsGrid } from './ResultStatsGrid';
import { ResultLeaderboard } from './ResultLeaderboard';
import { useGameStore } from '../../../store';
import { GameResult } from '@board-game/shared';
import { useMediaQuery } from '@mantine/hooks';
import React from 'react';

interface EndGameViewProps {
  result: GameResult;
  onReturnToMenu: () => void;
}

export const EndGameView = ({ result, onReturnToMenu }: EndGameViewProps) => { // [SRS-UI-VIEW-004]
  const gameState = useGameStore((state) => state.gameState);
  const isVictory = result.winner === 'Players';
  const isMobile = useMediaQuery('(max-width: 48em)');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.2 },
    },
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 120 } },
  } as const;

  return (
    <Center
      style={{ 
        width: '100%', 
        minHeight: '100dvh', 
        background: 'light-dark(rgba(255,255,255,0.9), rgba(0,0,0,0.85))', 
        backdropFilter: 'blur(20px)', 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        zIndex: 10000,
        overflowY: 'auto',
        padding: isMobile ? '0.75rem' : '1.5rem',
      }}
    >
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
        <motion.div variants={containerVariants} initial="hidden" animate="visible">
          <Stack align="center" style={{ width: 'min(92vw, 800px)' }}>

            <motion.div variants={itemVariants} style={{ width: '100%' }}>
              <ResultHeadline isVictory={isVictory} reason={result.reason} />
            </motion.div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible">
        <Stack align="center" style={{ width: 'min(92vw, 1000px)' }}>

          <motion.div variants={itemVariants} style={{ width: '100%' }}>
            <ResultHeadline isVictory={isVictory} reason={result.reason} />
          </motion.div>

          <motion.div variants={itemVariants} style={{ width: '100%' }}>
            <Grid gutter="xl">
              <Grid.Col span={{ base: 12, md: 7 }}>
                <Stack gap="md">
                  <Card p={isMobile ? 'md' : 'xl'}>
                    <ResultStatsGrid
                      finalStability={result.finalStability}
                      totalAP={result.totalAP}
                      milestonesCompleted={result.milestonesCompleted}
                    />
                  </Card>
                  
                  {result.stabilityHistory && result.stabilityHistory.length > 0 && (
                    <Card p="md" radius="lg" withBorder style={{ 
                      background: 'light-dark(rgba(255,255,255,0.4), rgba(15, 23, 42, 0.4))',
                      backdropFilter: 'blur(10px)'
                    }}>
                      <ResultHistoryChart
                        stabilityHistory={result.stabilityHistory}
                        apHistory={result.apHistory || {}}
                        playerNames={playerNames}
                        colors={playerColors}
                      />
                    </Card>
                  )}
                </Stack>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 5 }}>
                <Card p={isMobile ? 'md' : 'xl'} style={{ height: '100%' }}>
                  <Stack gap="xl">
                    <ResultLeaderboard
                      playerStats={result.playerStats}
                      players={gameState?.players || {}}
                    />

                    <AnimatedButton
                      variant="gradient"
                      gradient={{ from: 'indigo', to: 'cyan' }}
                      size="xl"
                      radius="md"
                      fullWidth
                      onClick={onReturnToMenu}
                    >
                      Return to Main Menu
                    </AnimatedButton>
                  </Stack>
                </Card>
              </Grid.Col>
            </Grid>
          </motion.div>
        </Stack>
      </motion.div>
    </Center>
  );
};
