import { Box, Text, Group, Stack, useMantineTheme } from '@mantine/core';
import { motion } from 'framer-motion';

interface ResultHistoryChartProps {
  stabilityHistory: number[];
  apHistory: Record<string, number[]>;
  playerNames: Record<string, string>;
  colors: Record<string, string>;
}

export const ResultHistoryChart = ({ stabilityHistory, apHistory, playerNames, colors }: ResultHistoryChartProps) => {
  const theme = useMantineTheme();
  
  const rounds = stabilityHistory.length;
  if (rounds < 2) return null;

  const width = 600;
  const height = 250;
  const padding = 30;

  const getX = (index: number) => padding + (index * (width - 2 * padding)) / (rounds - 1);
  const getY = (value: number, max: number) => height - padding - (value * (height - 2 * padding)) / max;

  // Stability Line (Red-ish or themed)
  const stabilityPoints = stabilityHistory.map((val, i) => `${getX(i)},${getY(val, 8)}`).join(' ');

  // AP Lines
  const maxAP = Math.max(...Object.values(apHistory).flatMap(h => h), 10);
  const apLines = Object.entries(apHistory).map(([pid, history]) => {
    const points = history.map((val, i) => `${getX(i)},${getY(val, maxAP)}`).join(' ');
    return { pid, points, color: colors[pid] || '#888' };
  });

  return (
    <Stack gap="xs">
      <Group justify="space-between">
        <Text size="sm" fw={700}>Match Progression</Text>
        <Group gap="xs">
          <LegendItem label="Stability" color={theme.colors.red[6]} isDashed />
          {Object.entries(playerNames).map(([pid, name]) => (
            <LegendItem key={pid} label={name} color={colors[pid]} />
          ))}
        </Group>
      </Group>

      <Box 
        style={{ 
          background: 'light-dark(rgba(255,255,255,0.5), rgba(0,0,0,0.2))', 
          borderRadius: theme.radius.md,
          border: `1px solid light-dark(${theme.colors.gray[2]}, ${theme.colors.dark[4]})`,
          overflow: 'hidden'
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Grid Lines */}
          {[0, 2, 4, 6, 8].map(tick => (
             <line 
                key={tick}
                x1={padding} y1={getY(tick, 8)} 
                x2={width - padding} y2={getY(tick, 8)} 
                stroke="currentColor" 
                strokeOpacity={0.1}
                strokeDasharray="4 4"
             />
          ))}

          {/* AP Lines */}
          {apLines.map(({ pid, points, color }) => (
            <motion.polyline
              key={pid}
              fill="none"
              stroke={color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
          ))}

          {/* Stability Line */}
          <motion.polyline
            fill="none"
            stroke={theme.colors.red[6]}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="8 4"
            points={stabilityPoints}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
          />

          {/* Points Decoration */}
          {stabilityHistory.map((val, i) => (
            <circle key={`s-${i}`} cx={getX(i)} cy={getY(val, 8)} r="4" fill={theme.colors.red[6]} />
          ))}
        </svg>
      </Box>
    </Stack>
  );
};

const LegendItem = ({ label, color, isDashed = false }: { label: string; color: string; isDashed?: boolean }) => (
  <Group gap={4} wrap="nowrap">
    <Box 
        w={12} h={4} 
        style={{ 
            backgroundColor: color, 
            borderRadius: 2,
            borderStyle: isDashed ? 'dashed' : 'solid',
            borderWidth: isDashed ? '0 0 2px 0' : '0'
        }} 
    />
    <Text size="xs" fw={500} style={{ whiteSpace: 'nowrap' }}>{label}</Text>
  </Group>
);
