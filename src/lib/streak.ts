/** Local-date streak helpers for the Dashboard (pure, unit-tested). */

export function localDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Consecutive local days ending today (or yesterday if today is not logged yet). */
export function streakOf(days: Set<string>, today = new Date()): number {
  let streak = 0;
  const d = new Date(today);
  if (!days.has(localDateKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(localDateKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
