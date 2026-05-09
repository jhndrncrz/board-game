import { Box, rem } from '@mantine/core';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../../store/useGameStore';
import { useEffect, useState } from 'react';

const EMOJI_MAP: Record<string, string> = {
    like: '👍',
    heart: '❤️',
    laugh: '😂',
    wow: '😲',
    sad: '😢',
    angry: '😡'
};

export const ReactionBubble = ({ playerId }: { playerId: string }) => {
    const reaction = useGameStore(s => s.playerReactions[playerId]);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (reaction && Date.now() - reaction.timestamp < 3000) {
            setVisible(true);
            const timer = setTimeout(() => setVisible(false), 3000);
            return () => clearTimeout(timer);
        } else {
            setVisible(false);
        }
    }, [reaction]);

    return (
        <AnimatePresence>
            {visible && reaction && (
                <Box
                    component={motion.div}
                    initial={{ scale: 0.5, y: 10, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.5, y: -10, opacity: 0 }}
                    style={{
                        position: 'absolute',
                        top: rem(-30),
                        left: rem(10),
                        fontSize: rem(24),
                        zIndex: 1000,
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                    }}
                >
                    {EMOJI_MAP[reaction.emoji] || '💬'}
                </Box>
            )}
        </AnimatePresence>
    );
};
