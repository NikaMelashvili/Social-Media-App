/** Parses a timestamp, treating ones without a timezone as UTC. */
export function parseDate(value: string): Date {
  const hasZone = /[zZ]|[+-]\d{2}:?\d{2}$/.test(value);
  return new Date(hasZone ? value : `${value}Z`);
}

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export function timeAgo(value: string | null): string {
  if (!value) return '';
  const date = parseDate(value);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = (date.getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return 'just now';
}

export function fullDate(value: string | null): string {
  return value ? parseDate(value).toLocaleString() : '';
}

/** Images are stored as raw base64; older data may already be a data URL. */
export function imageSrc(value: string): string {
  return value.startsWith('data:') ? value : `data:image/jpeg;base64,${value}`;
}
