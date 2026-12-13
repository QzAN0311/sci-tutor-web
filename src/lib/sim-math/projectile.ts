export interface ProjectileMetrics {
  ux: number;
  uy: number;
  totalTime: number;
  maxHeight: number;
  range: number;
  polyline: string;
  peakX: number;
  peakY: number;
  endX: number;
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
}

export function computeProjectileMetrics({
  speed,
  angleDeg,
  gravity,
}: {
  speed: number;
  angleDeg: number;
  gravity: number;
}): ProjectileMetrics {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = speed * Math.cos(rad);
  const uy = speed * Math.sin(rad);
  const totalTime = (2 * uy) / gravity;
  const maxHeight = (uy * uy) / (2 * gravity);
  const range = ux * totalTime;

  const originX = 40;
  const originY = 190;
  const maxPlotX = 450;
  const maxPlotY = 155;
  const scaleX = maxPlotX / 260;
  const scaleY = maxPlotY / 130;

  const points: string[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = (totalTime * i) / steps;
    const x = ux * t;
    const y = uy * t - 0.5 * gravity * t * t;
    const px = originX + x * scaleX;
    const py = originY - Math.max(0, y) * scaleY;
    points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }

  return {
    ux,
    uy,
    totalTime,
    maxHeight,
    range,
    polyline: points.join(" "),
    peakX: originX + (range / 2) * scaleX,
    peakY: originY - maxHeight * scaleY,
    endX: originX + range * scaleX,
    originX,
    originY,
    scaleX,
    scaleY,
  };
}

export function computeProjectileInstant(
  metrics: ProjectileMetrics,
  gravity: number,
  elapsed: number
) {
  const activeT = Math.min(elapsed, metrics.totalTime);
  const currX = metrics.ux * activeT;
  const currY = Math.max(
    0,
    metrics.uy * activeT - 0.5 * gravity * activeT * activeT
  );
  const currVy = metrics.uy - gravity * activeT;
  const ballPx = metrics.originX + currX * metrics.scaleX;
  const ballPy = metrics.originY - currY * metrics.scaleY;
  const vxVecLen = Math.min(45, metrics.ux * 1.1);
  const vyVecLen = Math.max(-45, Math.min(45, currVy * 1.1));

  return {
    activeT,
    currX,
    currY,
    currVy,
    ballPx,
    ballPy,
    vxVecLen,
    vyVecLen,
  };
}
