import { Box, Title } from '@mantine/core';
import { AnimatePresence, motion } from 'framer-motion';
import { TURN_PHASE } from '@board-game/shared';
import { useEffect, useState } from 'react';

interface HUDPhaseIndicatorOverlayProps {
  phase: string;
}

const PHASE_NAMES: Record<string, string> = {
  [TURN_PHASE.MAIN_ACTION]: 'MAIN ACTION',
  [TURN_PHASE.QUICK_WINDOW]: 'QUICK WINDOW',
  [TURN_PHASE.UPKEEP]: 'UPKEEP',
  [TURN_PHASE.REFUEL]: 'REFUEL',
};

export const HUDPhaseIndicatorOverlay = ({ phase }: HUDPhaseIndicatorOverlayProps) => {
  const [showPhase, setShowPhase] = useState<string | null>(null);

  useEffect(() => {
    if (!phase) return;
    
    setShowPhase(phase);
    const timer = setTimeout(() => {
      setShowPhase(null);
    }, 2000);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <AnimatePresence>
      {showPhase && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.5, y: -40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 2, filter: 'blur(10px)' }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 800,
            pointerEvents: 'none',
          }}
        >
          <Title
            order={1}
            style={{
               fontSize: '4rem',
               fontWeight: 900,
               color: 'white',
               textShadow: '0 0 20px rgba(0, 150, 255, 0.8), 0 0 10px rgba(255, 255, 255, 0.5)',
               letterSpacing: '0.1em',
            }}
          >
            {PHASE_NAMES[showPhase] || showPhase.toUpperCase()}
          </Title>
        </Box>
      )}
    </AnimatePresence>
  );
};
