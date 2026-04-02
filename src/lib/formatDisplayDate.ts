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

/**
 * Two calendar days from API `YYYY-MM-DD` (challenges, weekly summary).
 * Uses device locale; prefers `Intl.DateTimeFormat.formatRange` when available.
 */
export function formatYmdRange(start: string, end: string): string {
  const a = parseYmd(start);
  const b = parseYmd(end);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) {
    return `${start} → ${end}`;
  }
  try {
    const intl = new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formatRange = (intl as Intl.DateTimeFormat & { formatRange?(x: Date, y: Date): string })
      .formatRange;
    if (typeof formatRange === 'function') {
      return formatRange.call(intl, a, b);
    }
  } catch {
    /* fall through */
  }
  const one = (d: Date) =>
    d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  return `${one(a)} – ${one(b)}`;
}

/**
 * Any API ISO-8601 instant (comments, `updated_at`, audit fields).
 */
export function formatIsoDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso;
  }
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Same as {@link formatIsoDateTime}; use where the UI is specifically a comment time. */
export function formatCommentTimestamp(iso: string): string {
  return formatIsoDateTime(iso);
}
