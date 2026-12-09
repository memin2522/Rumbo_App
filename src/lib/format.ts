const DAY_MS = 24 * 60 * 60 * 1000;

const dateFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' });

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}

/** "hoy", "ayer", "hace 5 días", or the date for anything older than a month. */
export function formatRelativeDay(iso: string, now = Date.now()): string {
  const days = Math.floor((startOfDay(now) - startOfDay(Date.parse(iso))) / DAY_MS);
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 30) return `hace ${days} días`;
  return formatDate(iso);
}

/** "hoy, 3:45 p. m." or "12 nov 2026, 3:45 p. m." */
export function formatDateTime(iso: string, now = Date.now()): string {
  const day = formatRelativeDay(iso, now);
  return `${day}, ${timeFormat.format(new Date(iso))}`;
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Initials for an avatar: "María José Pérez" -> "MP". */
export function initials(firstName: string, lastName: string): string {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase();
}
