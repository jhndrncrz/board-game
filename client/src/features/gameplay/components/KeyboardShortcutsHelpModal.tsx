import { Badge, Group, Kbd, Modal, Stack, Table, Tabs, Text } from '@mantine/core';

interface KeyboardShortcutsHelpModalProps {
  opened: boolean;
  onClose: () => void;
}

const shortcutGroups = [
  {
    title: 'Board',
    tone: 'gameBlue' as const,
    rows: [
      { action: 'Move board focus', keys: ['Arrow keys'], detail: 'Move between neighboring hexes while the board is focused' },
      { action: 'Open tile actions', keys: ['Shift', 'F10'], detail: 'Opens the tile context menu from the keyboard' },
      { action: 'Open territory details', keys: ['V'], detail: 'From the tile context menu' },
      { action: 'Fullscreen territory view', keys: ['F'], detail: 'From the tile context menu or inspector' },
      { action: 'Execute tile action', keys: ['A'], detail: 'Annex, contest, or claim when available' },
    ],
  },
  {
    title: 'Cards',
    tone: 'gameTeal' as const,
    rows: [
      { action: 'Play selected card', keys: ['Enter'], detail: 'Opens target selection when needed' },
      { action: 'View card details', keys: ['I'], detail: 'Open the card inspector' },
      { action: 'Fullscreen card view', keys: ['F'], detail: 'Open the card in fullscreen inspector mode' },
      { action: 'Discard card', keys: ['Del'], detail: 'When discard is available' },
    ],
  },
  {
    title: 'Global',
    tone: 'gray' as const,
    rows: [
      { action: 'Close menus / inspectors', keys: ['Esc'], detail: 'Dismiss the current overlay' },
      { action: 'Open keyboard help', keys: ['?'], detail: 'Open this help panel' },
      { action: 'Advance phase', keys: ['Space'], detail: 'Matches the HUD phase action when available' },
    ],
  },
];

export function KeyboardShortcutsHelpModal({ opened, onClose }: KeyboardShortcutsHelpModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Keyboard Shortcuts"
      centered
      size="lg"
      withinPortal
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Context menus and inspectors support keyboard navigation. Use the tabs below to move between board,
          cards, and accessibility guidance.
        </Text>

        <Tabs defaultValue="board" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="board">
              <Group gap={6}>
                <Badge color="gameBlue" variant="light">Board</Badge>
              </Group>
            </Tabs.Tab>
            <Tabs.Tab value="cards">
              <Group gap={6}>
                <Badge color="gameTeal" variant="light">Cards</Badge>
              </Group>
            </Tabs.Tab>
            <Tabs.Tab value="accessibility">
              <Group gap={6}>
                <Badge color="gray" variant="light">Accessibility</Badge>
              </Group>
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="board" pt="md">
            <Stack gap={8}>
              <Text size="sm" c="dimmed">
                The game board is focusable. Once focused, use the arrow keys to move across tiles and the Context
                Menu key or Shift plus F10 to open tile actions.
              </Text>

              <Table withTableBorder highlightOnHover verticalSpacing="xs" horizontalSpacing="sm">
                <Table.Tbody>
                  {shortcutGroups[0].rows.map((row) => (
                    <Table.Tr key={row.action}>
                      <Table.Td>
                        <Text size="sm" fw={600}>
                          {row.action}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {row.detail}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: 'nowrap' }}>
                        {row.keys.map((key) => (
                          <Kbd key={key} mr={4}>
                            {key}
                          </Kbd>
                        ))}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="cards" pt="md">
            <Stack gap={8}>
              <Text size="sm" c="dimmed">
                Cards can be inspected before they are played. Targeted cards will prompt for a player or tile when
                needed, so keyboard users can confirm the same flows as mouse users.
              </Text>

              <Table withTableBorder highlightOnHover verticalSpacing="xs" horizontalSpacing="sm">
                <Table.Tbody>
                  {shortcutGroups[1].rows.map((row) => (
                    <Table.Tr key={row.action}>
                      <Table.Td>
                        <Text size="sm" fw={600}>
                          {row.action}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {row.detail}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: 'nowrap' }}>
                        {row.keys.map((key) => (
                          <Kbd key={key} mr={4}>
                            {key}
                          </Kbd>
                        ))}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="accessibility" pt="md">
            <Stack gap={8}>
              <Text size="sm" c="dimmed">
                Use Escape to close the current overlay, question mark to open this guide, and Space to advance the
                current turn or resolve a passable prompt when the game allows it.
              </Text>

              <Table withTableBorder highlightOnHover verticalSpacing="xs" horizontalSpacing="sm">
                <Table.Tbody>
                  {shortcutGroups[2].rows.map((row) => (
                    <Table.Tr key={row.action}>
                      <Table.Td>
                        <Text size="sm" fw={600}>
                          {row.action}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {row.detail}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right" style={{ whiteSpace: 'nowrap' }}>
                        {row.keys.map((key) => (
                          <Kbd key={key} mr={4}>
                            {key}
                          </Kbd>
                        ))}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Stack>
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Modal>
  );
}