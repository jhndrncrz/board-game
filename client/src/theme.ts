import { GAME_COLORS } from './constants/colors';
import {
  Button,
  Card,
  createTheme,
  localStorageColorSchemeManager,
  Modal,
  Paper,
  type MantineColorsTuple,
} from '@mantine/core';

const gameBlue: MantineColorsTuple = [
  '#e8f3ff',
  '#d3e4ff',
  '#a8c8ff',
  '#7aaafd',
  '#548ff8',
  '#3d7ef6',
  '#2f75f6',
  '#2064db',
  '#1559c4',
  '#004cad',
];

const gameTeal: MantineColorsTuple = [
  '#e9fbf6',
  '#d7f4ec',
  '#afe9d7',
  '#83ddc1',
  '#62d3af',
  '#4ccca2',
  '#3ec89a',
  '#2db187',
  '#1ea077',
  '#008e67',
];

export const colorSchemeManager = localStorageColorSchemeManager({
  key: 'board-game-color-scheme',
});

export const appTheme = createTheme({
  primaryColor: 'gameBlue',
  colors: {
    gameBlue: GAME_COLORS.blue,
    gameTeal: GAME_COLORS.teal,
  },
  defaultRadius: 'md',
  fontFamily: 'Outfit, sans-serif',
  headings: {
    fontFamily: 'Outfit, sans-serif',
    fontWeight: '800',
  },
  components: {
    Button: Button.extend({
      defaultProps: {
        radius: 'md',
        color: 'gameBlue',
      },
      styles: {
        root: {
          fontWeight: 700,
          transition: 'background-color 120ms ease, color 120ms ease, border-color 120ms ease, transform 120ms ease',
          '&[data-disabled]': {
            backgroundColor: 'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4))',
            color: 'light-dark(var(--mantine-color-gray-6), var(--mantine-color-dark-2))',
            borderColor: 'transparent',
          },
          '&[data-variant="default"]': {
            backgroundColor: 'light-dark(var(--mantine-color-white), var(--mantine-color-dark-6))',
            color: 'light-dark(var(--mantine-color-gray-8), var(--mantine-color-gray-0))',
            borderColor: 'light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4))',
            '&:hover': {
              backgroundColor: 'light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-5))',
            },
          },
        },
      },
    }),
    Card: Card.extend({
      defaultProps: {
        radius: 'lg',
        withBorder: true,
      },
      styles: theme => ({
        root: {
          backgroundColor: 'light-dark(var(--mantine-color-white), var(--mantine-color-dark-6))',
          borderColor: 'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4))',
          boxShadow: theme.shadows.md,
        },
      }),
    }),
    Paper: Paper.extend({
      defaultProps: {
        radius: 'md',
        withBorder: true,
      },
      styles: theme => ({
        root: {
          backgroundColor: 'light-dark(var(--mantine-color-white), var(--mantine-color-dark-6))',
          borderColor: 'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4))',
        },
      }),
    }),
    Modal: Modal.extend({
      defaultProps: {
        radius: 'lg',
        overlayProps: {
          blur: 3,
          opacity: 0.55,
        },
      },
      styles: theme => ({
        content: {
          backgroundColor: 'light-dark(var(--mantine-color-white), var(--mantine-color-dark-6))',
          borderColor: 'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4))',
        },
      }),
    }),
  },
});
