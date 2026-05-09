const HEX_SIZE = 44;

export { HEX_SIZE };

export const hexToPixel = (q: number, r: number): { x: number; y: number } => ({
  x: HEX_SIZE * Math.sqrt(3) * (q + r / 2),
  y: (HEX_SIZE * 3 * r) / 2,
});

export const pixelToHex = (mx: number, my: number): { q: number; r: number } => {
  const q = (Math.sqrt(3) / 3 * mx - 1 / 3 * my) / HEX_SIZE;
  const r = (2 / 3 * my) / HEX_SIZE;
  const qRound = Math.round(q);
  const rRound = Math.round(r);
  const sRound = Math.round(-q - r);

  let qFin = qRound;
  let rFin = rRound;

  const qDiff = Math.abs(qRound - q);
  const rDiff = Math.abs(rRound - r);
  const sDiff = Math.abs(sRound - (-q - r));

  if (qDiff > rDiff && qDiff > sDiff) qFin = -rFin - sRound;
  else if (rDiff > sDiff) rFin = -qFin - sRound;

  return { q: qFin, r: rFin };
};
