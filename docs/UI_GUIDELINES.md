# UI Implementation & Guidelines

This document provides guidelines for maintaining and extending the UI of the Global Accord board game using Mantine and our custom component abstractions.

## Core Design Principles

1.  **Glassmorphism First**: Components should feel light, airy, and layered. Use `Card` or `Paper` with our themed variants for this effect.
2.  **Theme-Aware Components**: Never hardcode colors. Use Mantine colors (e.g., `c="indigo.4"` or `c="var(--mantine-color-text)"`) to ensure consistency across light and dark modes.
3.  **Semantic Grouping**: Group related stats and information using `Stack` (vertical) and `Group` (horizontal) instead of manual spacing.
4.  **Feedback & Micro-interactions**: Use `Transition` for showing/hiding elements and `framer-motion` for physics-based animations.

## Shared Component Library

### 1. `ResourceBadge`
Standardizes the display of the three main resources.
- **Location**: `src/components/common/ResourceBadge.tsx`
- **When to use**: Anywhere resources are mentioned (Hand, HUD, Trade requests).
- **Props**: `type` (NAT, POP, TECH), `value`, `size`, `showLabel`.

### 2. `PlayerIdentity`
Unified player display showing name, color, and status.
- **Location**: `src/components/common/PlayerIdentity.tsx`
- **When to use**: Lobby lists, Turn indicators, results screens.
- **Features**: Handles "me" highlighting and host/ready badges.

### 3. `GlassPanel` (Themed Card)
Instead of a separate component, our Mantine `Card` and `Paper` are pre-styled for glassmorphism.
- **Usage**:
  ```tsx
  <Card shadow="md" p="md" radius="lg" withBorder>
    {/* Content */}
  </Card>
  ```

## Working with Mantine

### Buttons & Inputs
- Use `Button` with `variant="gradient"` for primary actions.
- Use `TextInput` and `NumberInput` with `size="sm"` or `size="xs"` for dense game UIs.
- All inputs are styled to match the glassmorphism theme via the `createTheme` config in `main.tsx`.

### Layout Utilities
- **Stack**: Use `gap="xs"` or `gap="sm"` for list-like layouts.
- **Group**: Use `justify="space-between"` for headers and items.
- **Box**: Use for absolute positioning or custom styles.

## Theming (Light/Dark Mode)

We use the Mantine `light-dark()` CSS function and themed variables.
- Colors are pulled from `var(--mantine-color-...)`.
- Glass background is handled by `var(--glass-bg)`.
- Glass border is handled by `var(--glass-border)`.

## Dark/Light Mode Safety

To ensure the game is perfectly legible and aesthetically pleasing in both themes, follow these safety rules:

### 1. Color Abstraction
**DON'T**: Use hex codes or hardcoded RGB values for text, borders, or backgrounds.
**DO**: Use Mantine variables or the `light-dark()` function.
```css
/* Custom CSS */
.my-element {
  background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8));
  color: var(--mantine-color-text);
}
```

### 2. Translucency & Glassmorphism
Translucency behaves differently in dark vs. light modes.
- **Light Mode**: Use higher opacity (e.g., `0.85`) to ensure text doesn't clash with colorful backgrounds.
- **Dark Mode**: Use lower opacity (e.g., `0.7`) to let the "glow" of background elements through without making the surface too bright.
- **Themed Variable**: Use `var(--glass-bg)` which is pre-configured in `theme.css`.

### 3. Icon Contrast
Icons should generally match the text color or a themed primary color. Avoid using "black" or "white" icons directly.
```tsx
<IconSend color="var(--mantine-color-indigo-filled)" />
```

### 4. Interactive Surfaces
Buttons and interactive items should have subtle backgrounds in light mode and clearer "glows" in dark mode.
- Use `variant="light"` for secondary actions; it automatically adapts to the current color scheme.

---

## Component Abstraction Patterns

### When to Abstract?
1.  **Repetition**: If the same layout pattern appears twice (e.g., Player Identity).
2.  **Complexity**: If a render block exceeds 50 lines (e.g., World Event Overlay).
3.  **Domain Concept**: If the data structure has a specific game meaning (e.g., `Card` -> `GameCard`).

### Sub-component Structure
Store screen-specific sub-components in a subfolder (e.g., `src/components/Lobby/`). Use `src/components/common/` for components shared across multiple major screens.

