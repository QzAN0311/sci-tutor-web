export function computeDilution({
  c1,
  v1,
  v2,
}: {
  c1: number;
  v1: number;
  v2: number;
}) {
  const effectiveV2 = Math.max(v1, v2);
  const c2 = (c1 * v1) / effectiveV2;
  const waterAdded = effectiveV2 - v1;
  const moles = c1 * (v1 / 1000);

  return {
    effectiveV2,
    c2,
    waterAdded,
    moles,
    stockOpacity: Math.min(0.9, 0.25 + (c1 / 6) * 0.65),
    dilutedOpacity: Math.min(0.9, 0.12 + (c2 / 6) * 0.78),
    stockFillHeight: Math.max(18, (v1 / 200) * 90),
    dilutedFillHeight: Math.max(20, (effectiveV2 / 1000) * 100),
  };
}
