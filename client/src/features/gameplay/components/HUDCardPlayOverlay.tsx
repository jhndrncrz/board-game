import { Box, Title, Text, Stack } from '@mantine/core';
import { AnimatePresence, motion } from 'framer-motion';
import { GameAnnouncement, Player, Card as CardType } from '@board-game/shared';
import { useEffect, useState } from 'react';
import { GameCard } from '../../../shared/ui';

interface HUDCardPlayOverlayProps {
  announcements: GameAnnouncement[];
  players: Record<string, Player>;
}

export const HUDCardPlayOverlay = ({ announcements, players }: HUDCardPlayOverlayProps) => {
  const [activePlay, setActivePlay] = useState<{ card: CardType; player: Player; message: string } | null>(null);

  useEffect(() => {
    if (!announcements.length) return;
    const latest = announcements[announcements.length - 1];
    
    // Look for freshly played cards within the last few ms.
    if ((latest.kind === 'action' || latest.kind === 'system') && latest.cardId && latest.actorId) {
      if (Date.now() - latest.timestamp < 1000) {
         const player = players[latest.actorId];
         // Search standard ALL_CARDS list to reconstruct an instance of this card visually.
         const baseId = latest.cardId.replace(/_\d+$/, '');
         const cardBase: CardType = { id: latest.cardId, name: "Played Card", type: latest.kind === "action" ? "Action" : "Policy", alignment: "Balanced", description: latest.message };

         if (player && cardBase) {
             const visualCard = cardBase ? { ...cardBase, id: latest.cardId } : null;
             setActivePlay({ card: visualCard, player, message: latest.message });
             
             const timer = setTimeout(() => {
               setActivePlay(null);
             }, 3000);
             return () => clearTimeout(timer);
         }
      }
    }
  }, [announcements, players]);

  return (
    <AnimatePresence>
      {activePlay && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.8, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          style={{
            position: 'absolute',
            top: '45%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 900,
            pointerEvents: 'none',
          }}
        >
          <Stack align="center" gap="sm" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
             <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
             >
                <Text size="xl" fw={900} c={activePlay.player.color || 'white'}>
                  {activePlay.player.name.toUpperCase()} PLAYS
                </Text>
             </motion.div>
             
             <motion.div
                initial={{ scale: 0.5, rotateY: 90 }}
                animate={{ scale: 1.2, rotateY: 0 }}
                transition={{ type: 'spring', damping: 15, stiffness: 200, delay: 0.1 }}
                style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))' }}
             >
               <GameCard card={activePlay.card} playable={false} disableAnimation />
             </motion.div>

             <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
             >
                <Title order={3} c="white" style={{ background: 'rgba(0,0,0,0.4)', padding: '4px 12px', borderRadius: '100px' }}>
                  {activePlay.card.name}
                </Title>
             </motion.div>
          </Stack>
        </Box>
      )}
    </AnimatePresence>
  );
};
