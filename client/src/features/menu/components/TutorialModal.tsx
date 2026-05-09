import {
    Badge,
    Card,
    Divider,
    Group,
    List,
    Modal,
    Stack,
    Text,
    ThemeIcon,
    Title,
    Button,
} from '@mantine/core';
import {
    IconBulb,
    IconCards,
    IconCircleCheck,
    IconInfoCircle,
    IconSettings,
    IconTrophy,
} from '@tabler/icons-react';
import { useState } from 'react';

interface TutorialModalProps {
    opened: boolean;
    onClose: () => void;
}

const STEPS = [
    {
        title: 'Welcome to GLOBAL ACCORD',
        content:
            'GLOBAL ACCORD is a semi-cooperative survival strategy game. Your table must grow AP and finish SDG milestones before global stability collapses.',
        icon: <IconInfoCircle />,
        color: 'indigo',
        bullets: [
            'Global stability at 0 ends the match immediately for everyone.',
            'You still compete for tempo, tiles, and card efficiency.',
            'Track AP threshold and milestone progress every round.',
        ],
    },
    {
        title: '1. Main Action',
        content:
            'On your turn, take exactly one main action: usually play an Action/Policy card or use one legal main-action ability.',
        icon: <IconCards />,
        color: 'orange',
        bullets: [
            'Pick one high-impact play: annex, contest, trade, aid, or policy setup.',
            'Check prerequisites before committing resources.',
            'Cooperative cards usually raise stability and selfish cards usually lower it.',
        ],
    },
    {
        title: '2. Quick Window',
        content:
            'After Main Action, Quick Window priority starts with the active player and then passes through each other player in order.',
        icon: <IconCircleCheck />,
        color: 'green',
        bullets: [
            'On your priority pass, play one Quick card or use Pass Quick Window.',
            'You do not get repeated responses in the same window.',
            'Use Quick plays to protect key resources or deny spikes.',
        ],
    },
    {
        title: '3. Upkeep and Refuel',
        content:
            'After Quick Window, Upkeep resolves production, costs, and collapse checks. Refuel then draws the active player back to 5 cards.',
        icon: <IconSettings />,
        color: 'red',
        bullets: [
            'Upkeep pressure scales with population and tile support.',
            'If Natural Resources or Population hit 0, the nation enters collapse.',
            'A collapsed nation has one upkeep cycle to recover before elimination.',
        ],
    },
    {
        title: '4. Round End Events',
        content:
            'After the last player refuels, resolve the next world event from the event deck. If stability is 3 or lower, resolve a second event immediately.',
        icon: <IconBulb />,
        color: 'teal',
        bullets: [
            'World events can affect all nations at once.',
            'Some events create player choice requests you must answer.',
            'Lower stability means stronger round-end pressure.',
        ],
    },
    {
        title: 'Winning & Losing',
        content:
            'Global victory requires AP threshold, stability above 0, and at least 3 completed SDG milestones.',
        icon: <IconTrophy />,
        color: 'yellow',
        bullets: [
            'Stability at 0 is immediate global defeat.',
            'If all nations are eliminated, the table loses.',
            'Coordinate milestone timing instead of single-engine AP farming.',
        ],
    },
];

export const TutorialModal = ({ opened, onClose }: TutorialModalProps) => {
    const [step, setStep] = useState(0);

    return (
        <Modal 
            opened={opened} 
            onClose={onClose} 
            title="How to Play" 
            size="lg"
            centered
        >
            <Stack gap="md">
                <Card withBorder>
                    <Group wrap="nowrap" align="flex-start" gap="md">
                        <ThemeIcon size={42} variant="light" radius="xl" color={STEPS[step].color}>
                            {STEPS[step].icon}
                        </ThemeIcon>
                        <Stack gap={4}>
                            <Group gap="xs">
                                <Badge variant="light">Step {step + 1} / {STEPS.length}</Badge>
                                <Badge variant="dot" color={STEPS[step].color}>Guide</Badge>
                            </Group>
                            <Title order={4}>{STEPS[step].title}</Title>
                            <Text size="sm" c="dimmed">{STEPS[step].content}</Text>
                        </Stack>
                    </Group>
                </Card>

                <Card withBorder>
                    <Stack gap="xs">
                        <Group gap="xs">
                            <ThemeIcon size={22} variant="light" color="blue">
                                <IconBulb size={14} />
                            </ThemeIcon>
                            <Text fw={600} size="sm">Tactical Tips</Text>
                        </Group>
                        <List spacing="xs" size="sm" c="dimmed" center>
                            {STEPS[step].bullets.map((item) => (
                                <List.Item key={item}>{item}</List.Item>
                            ))}
                        </List>
                    </Stack>
                </Card>

                <Card withBorder>
                    <Stack gap={6}>
                        <Text fw={600} size="sm">Quick Controls</Text>
                        <Text size="sm" c="dimmed">ESC: Open pause/settings menu</Text>
                        <Text size="sm" c="dimmed">Lobby: Toggle Ready before host can launch</Text>
                        <Text size="sm" c="dimmed">Chat: Use it to coordinate card timing and trades</Text>
                    </Stack>
                </Card>

                <Divider />
                <Group justify="space-between">
                    <Text size="xs" c="dimmed">Step {step + 1} of {STEPS.length}</Text>
                    <Group gap="xs">
                        <Button variant="subtle" size="xs" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>Previous</Button>
                        {step < STEPS.length - 1 ? (
                            <Button variant="light" size="xs" onClick={() => setStep(s => s + 1)}>Next</Button>
                        ) : (
                            <Button variant="filled" color="blue" size="xs" onClick={onClose}>Got it!</Button>
                        )}
                    </Group>
                </Group>
            </Stack>
        </Modal>
    );
};
