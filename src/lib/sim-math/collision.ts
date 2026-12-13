export type CollisionMode = "elastic" | "inelastic";

export function computeCollisionState({
  mode,
  m1,
  u1,
  m2,
  u2,
  time,
}: {
  mode: CollisionMode;
  m1: number;
  u1: number;
  m2: number;
  u2: number;
  time: number;
}) {
  const tCollide = 1.6;
  const v1After =
    mode === "elastic"
      ? ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2)
      : (m1 * u1 + m2 * u2) / (m1 + m2);
  const v2After =
    mode === "elastic" ? (2 * m1 * u1 + (m2 - m1) * u2) / (m1 + m2) : v1After;

  const pBefore = m1 * u1 + m2 * u2;
  const pAfter = m1 * v1After + m2 * v2After;
  const ekBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const ekAfter = 0.5 * m1 * v1After * v1After + 0.5 * m2 * v2After * v2After;

  const pxPerMeter = 16;
  const collideX = 240;
  let x1 = collideX - 24;
  let x2 = collideX + 24;

  if (time < tCollide) {
    const dtBefore = tCollide - time;
    x1 = collideX - 24 - u1 * dtBefore * pxPerMeter;
    x2 = collideX + 24 - u2 * dtBefore * pxPerMeter;
  } else {
    const dtAfter = time - tCollide;
    x1 = collideX - 24 + v1After * dtAfter * pxPerMeter;
    x2 = collideX + 24 + v2After * dtAfter * pxPerMeter;
  }

  return {
    v1After,
    v2After,
    pBefore,
    pAfter,
    ekBefore,
    ekAfter,
    clampedX1: Math.max(35, Math.min(410, x1)),
    clampedX2: Math.max(35, Math.min(435, x2)),
    isPost: time >= tCollide,
  };
}
