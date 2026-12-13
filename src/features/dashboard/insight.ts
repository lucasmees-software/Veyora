/**
 * A plain template over real numbers, not an AI analysis. It is shown with a
 * "Preview" label until an actual AI service exists.
 */
export function volumeInsight(
  series: { deltaPct: number | null }[],
): string | null {
  const last = series[series.length - 1];
  if (!last || last.deltaPct === null) return null;

  const pct = Math.round(Math.abs(last.deltaPct));
  if (pct < 1) {
    return "Last week's training volume was about the same as the week before.";
  }
  return last.deltaPct > 0
    ? `Last week's training volume was up ${pct}% on the week before.`
    : `Last week's training volume was down ${pct}% on the week before.`;
}