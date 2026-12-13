export function computeColligative({
  molality,
  maxDots,
}: {
  molality: number;
  maxDots: number;
}) {
  const deltaTb = 0.51 * molality;
  const deltaTf = 1.86 * molality;
  return {
    deltaTb,
    deltaTf,
    boilingPoint: 100 + deltaTb,
    freezingPoint: 0 - deltaTf,
    soluteCount: Math.round((molality / 4) * maxDots),
    boilFillH: Math.min(130, 90 + deltaTb * 10),
    freezeFillH: Math.max(12, 40 - deltaTf * 4),
  };
}
