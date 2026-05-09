import { Card, Stack, Group, Text, Progress, Button, Box } from '@mantine/core';
import { IconTrophy, IconActivity } from '@tabler/icons-react';

interface HUDProgressSectionProps {
  totalAP: number;
  threshold: number;
  globalStability: number;
  showMilestones: boolean;
  onToggleMilestones: () => void;
}

export const HUDProgressSection = ({
  totalAP,
  threshold,
  globalStability,
  showMilestones,
  onToggleMilestones
}: HUDProgressSectionProps) => {
  const isCritical = globalStability <= 2;
  const progressPercent = Math.min(100, (totalAP / threshold) * 100);

  return (
    <Card className={isCritical ? 'stability-critical' : ''} style={{ pointerEvents: 'auto', width: 'min(100%, 20rem)', flex: '1 1 16rem' }}>
      <Stack gap="xs">
        {/* Victory Progress */}
        <Box>
           <Group justify="space-between" mb={4}>
             <Group gap={4}>
               <IconTrophy size={14} color="var(--mantine-color-yellow-filled)" />
               <Text size="xs" fw={700} tt="uppercase">Victory Goal</Text>
             </Group>
             <Text size="xs" fw={700}>{totalAP} / {threshold} AP</Text>
           </Group>
           <Progress 
             value={progressPercent} 
             size="sm" 
             radius="xl" 
             color="yellow" 
             striped 
             animated={progressPercent > 0} 
           />
        </Box>

        {/* Stability Section */}
        <Box mt={2}>
           <Group justify="space-between" mb={4}>
             <Group gap={4}>
               <IconActivity size={14} color={isCritical ? 'red' : 'green'} />
               <Text size="xs" fw={700} tt="uppercase">Global Stability</Text>
             </Group>
             <Text size="xs" fw={700} c={isCritical ? 'red' : 'green'}>{globalStability} / 8</Text>
           </Group>
           <Progress 
             value={(globalStability/8)*100} 
             size="sm" 
             color={globalStability > 5 ? 'green' : globalStability > 2 ? 'yellow' : 'red'} 
           />
        </Box>

        <Button 
          variant="subtle" 
          size="compact-xs" 
          fullWidth 
          mt="xs" 
          color="indigo" 
          onClick={onToggleMilestones}
          className="glass-button"
        >
          {showMilestones ? 'Hide SDG Milestones' : 'View SDG Milestones'}
        </Button>
      </Stack>
    </Card>
  );
};
