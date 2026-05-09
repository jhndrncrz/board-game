import type { MantineTheme } from '@mantine/core';
import type { GameState, Tile } from '@board-game/shared';
import { HEX_SIZE, hexToPixel } from './boardMath';

const getResourceColor = (theme: MantineTheme, type: string, isDark: boolean): string => {
  switch (type) {
    case 'NaturalResource':
      return isDark ? theme.colors.teal[9] : theme.colors.teal[1];
    case 'Population':
      return isDark ? theme.colors.blue[9] : theme.colors.blue[1];
    case 'Technology':
      return isDark ? theme.colors.orange[9] : theme.colors.orange[1];
    default:
      return isDark ? theme.colors.dark[8] : theme.colors.gray[0];
  }
};

const drawResourceIcon = (
  ctx: CanvasRenderingContext2D,
  theme: MantineTheme,
  type: string,
  x: number,
  y: number,
  size: number,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const iconSize = size * 0.4;

  if (type === 'NaturalResource') {
    ctx.fillStyle = theme.colors.teal[6];
    ctx.moveTo(0, -iconSize);
    ctx.bezierCurveTo(iconSize, -iconSize, iconSize, iconSize, 0, iconSize);
    ctx.bezierCurveTo(-iconSize, iconSize, -iconSize, -iconSize, 0, -iconSize);
  } else if (type === 'Population') {
    ctx.fillStyle = theme.colors.blue[6];
    ctx.arc(0, -iconSize * 0.5, iconSize * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, iconSize * 0.6, iconSize * 0.8, iconSize * 0.6, 0, 0, Math.PI * 2);
  } else if (type === 'Technology') {
    ctx.fillStyle = theme.colors.orange[6];
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-iconSize * 0.2, -iconSize, iconSize * 0.4, iconSize * 0.4);
    }
    ctx.beginPath();
    ctx.arc(0, 0, iconSize * 0.6, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
};

interface DrawBoardFrameArgs {
  ctx: CanvasRenderingContext2D;
  canvasWidth: number;
  canvasHeight: number;
  camera: { x: number; y: number; zoom: number };
  gameState: GameState;
  hoveredTileId: string | null;
  selectedTileId: string | null;
  theme: MantineTheme;
  isDark: boolean;
}

export const drawBoardFrame = ({
  ctx,
  canvasWidth,
  canvasHeight,
  camera,
  gameState,
  hoveredTileId,
  selectedTileId,
  theme,
  isDark,
}: DrawBoardFrameArgs) => {
  ctx.fillStyle = isDark ? theme.colors.dark[9] : theme.colors.gray[0];
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  ctx.save();
  ctx.translate(canvasWidth / 2 + camera.x, canvasHeight / 2 + camera.y);
  ctx.scale(camera.zoom, camera.zoom);

  for (const tile of Object.values(gameState.board) as Tile[]) {
    const { x, y } = hexToPixel(tile.q, tile.r);
    const isHovered = hoveredTileId === tile.id;
    const isSelected = selectedTileId === tile.id;

    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI / 180) * (60 * i - 30);
      const size = isHovered ? HEX_SIZE + 1 : HEX_SIZE;
      const px = x + size * Math.cos(angle);
      const py = y + size * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    let baseColor = getResourceColor(theme, tile.resourcePrefix || '', isDark);
    let strokeColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    let strokeWidth = 1;

    if (tile.ownerId) {
      const player = gameState.players[tile.ownerId];
      if (player) {
        baseColor = player.color;
        strokeColor = player.color;
        strokeWidth = 2;
      }
    }

    const grad = ctx.createRadialGradient(x, y, 0, x, y, HEX_SIZE);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(1, isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)');

    ctx.fillStyle = grad;
    ctx.fill();

    if (tile.ownerId) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 6;
      ctx.strokeStyle = isDark ? '#fff' : '#000';
      ctx.stroke();
      ctx.restore();
    }

    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    if (isSelected) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = isDark ? '#fff' : theme.colors.indigo[6];
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (tile.resourcePrefix) {
      drawResourceIcon(ctx, theme, tile.resourcePrefix, x, y, HEX_SIZE);
    }

    if (tile.isHome) {
      ctx.fillStyle = isDark ? '#fff' : '#000';
      ctx.beginPath();
      ctx.arc(x + 12, y - 12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isDark ? '#000' : '#fff';
      ctx.font = 'bold 8px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', x + 12, y - 12);
    }
  }

  ctx.restore();
};
