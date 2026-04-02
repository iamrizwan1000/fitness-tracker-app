/**
 * Turn API snake_case keys into short title-style labels for UI (not for i18n keys).
 */
export function humanizeSnakeCaseKey(key: string): string {
  if (!key.trim()) {
    return key;
  }
  return key
    .split('_')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

/**
 * `DailyWin` → "Daily Win" for share-card type ids (PascalCase from server).
 */
export function humanizePascalCaseId(id: string): string {
  const spaced = id.replace(/([A-Z])/g, ' $1').trim();
  return spaced
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}
