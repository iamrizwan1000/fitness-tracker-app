/** Stable noon UTC avoids timezone shifting the calendar day. */
function parseYmd(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function formatShortDisplayDate(iso: string): string {
  const d = parseYmd(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDisplayDate(iso: string): string {
  const d = parseYmd(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
