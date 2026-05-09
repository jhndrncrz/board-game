import { Box, Title, Text, Center } from '@mantine/core';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { TURN_PHASE } from '@board-game/shared';
import { useGameStore } from '../../../store';

const PHASE_METADATA = {
  [TURN_PHASE.MAIN_ACTION]: { title: 'MAIN ACTION', color: 'blue', subtitle: 'Execute your primary tactical move' },
  [TURN_PHASE.QUICK_WINDOW]: { title: 'QUICK RESPONSE', color: 'indigo', subtitle: 'Intervene with quick maneuvers' },
  [TURN_PHASE.UPKEEP]: { title: 'UPKEEP & LOGISTICS', color: 'orange', subtitle: 'Global events and resource cycle' },
  [TURN_PHASE.REFUEL]: { title: 'REFUEL & DRAFT', color: 'teal', subtitle: 'Replenishing your reach' },
};

export const PhaseSplash = () => {
  const { gameState } = useGameStore();
  const [activePhase, setActivePhase] = useState<TURN_PHASE | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (gameState?.phase && gameState.phase !== activePhase) {
      setActivePhase(gameState.phase);
      setShow(true);
      const timer = setTimeout(() => setShow(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [gameState?.phase]);

  const meta = activePhase ? PHASE_METADATA[activePhase] : null;

  return (
    <AnimatePresence>
      {show && meta && (
        <Box
          component={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <motion.div
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 1.1, y: -20 }}
            transition={{ type: 'spring', damping: 15 }}
          >
            <Box
              p="xl"
              style={{
                textAlign: 'center',
                textShadow: '0 4px 12px rgba(0,0,0,0.5)',
              }}
            >
              <Title 
                order={1} 
                c={meta.color}
                style={{ 
                  fontSize: 'clamp(2.5rem, 8vw, 5rem)', 
                  letterSpacing: '0.2em',
                  fontWeight: 900,
                }}
              >
                {meta.title}
              </Title>
              <Text 
                size="xl" 
                fw={600} 
                c="white" 
                opacity={0.9}
                style={{ letterSpacing: '0.1em' }}
              >
                {meta.subtitle}
              </Text>
              
              <Box mt="md" h={4} w="100%">
                 <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 2, ease: "linear" }}
                    style={{ height: '100%', backgroundColor: `var(--mantine-color-${meta.color}-filled)` }}
                 />
              </Box>
            </Box>
          </motion.div>
        </Box>
      )}
    </AnimatePresence>
  );
};
