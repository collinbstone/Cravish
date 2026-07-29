const FULL_TERM_WEEKS = 40;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Gestational age from a due date. A pregnancy is dated as 40 weeks, so the
 * current week is 40 minus however many weeks remain until the due date.
 * Returns null for a missing/invalid date, and clamps to 0-42.
 */
export function gestationalWeeks(dueDateIso?: string): number | null {
  if (!dueDateIso) return null;

  const due = new Date(`${dueDateIso}T00:00:00`);
  if (Number.isNaN(due.getTime())) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysRemaining = Math.round((due.getTime() - today.getTime()) / MS_PER_DAY);
  const weeks = FULL_TERM_WEEKS - Math.floor(daysRemaining / 7);

  return Math.max(0, Math.min(42, weeks));
}

export function trimesterFromWeeks(weeks: number): 1 | 2 | 3 {
  if (weeks < 14) return 1;
  if (weeks < 28) return 2;
  return 3;
}

export function formatDueDate(dueDateIso?: string): string | null {
  if (!dueDateIso) return null;
  const due = new Date(`${dueDateIso}T00:00:00`);
  if (Number.isNaN(due.getTime())) return null;
  return due.toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
