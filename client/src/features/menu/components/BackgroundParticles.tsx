import { motion } from 'framer-motion';
import { Box } from '@mantine/core';
import { useMemo } from 'react';

export const BackgroundParticles = () => {
    const particles = useMemo(() => {
        return Array.from({ length: 20 }).map((_, i) => ({
            id: i,
            size: Math.random() * 4 + 2,
            x: Math.random() * 100,
            y: Math.random() * 100,
            duration: Math.random() * 20 + 10,
            delay: Math.random() * 5,
        }));
    }, []);

    return (
        <Box style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
            {particles.map((p) => (
                <motion.div
                    key={p.id}
                    initial={{ x: `${p.x}vw`, y: `${p.y}vh`, opacity: 0 }}
                    animate={{
                        y: ['-10vh', '110vh'],
                        opacity: [0, 0.3, 0],
                        x: [`${p.x}vw`, `${p.x + (Math.random() * 10 - 5)}vw`]
                    }}
                    transition={{
                        duration: p.duration,
                        repeat: Infinity,
                        delay: p.delay,
                        ease: "linear"
                    }}
                    style={{
                        position: 'absolute',
                        width: p.size,
                        height: p.size,
                        backgroundColor: 'light-dark(var(--mantine-color-gray-5), var(--mantine-color-gray-2))',
                        borderRadius: '50%',
                        filter: 'blur(1px)',
                    }}
                />
            ))}
        </Box>
    );
};
