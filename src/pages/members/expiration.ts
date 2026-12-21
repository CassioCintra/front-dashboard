const MINUTE = 60_000;
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 24 * 60 * MINUTE],
  ['hour', 60 * MINUTE],
  ['minute', MINUTE],
];
const relative = new Intl.RelativeTimeFormat('pt-BR');

export function hasExpired(expiresAt: string, now = Date.now()): boolean {
  return Date.parse(expiresAt) <= now;
}

export function describeExpiration(
  expiresAt: string,
  now = Date.now(),
): string {
  const left = Date.parse(expiresAt) - now;
  return `${left > 0 ? 'expira' : 'expirou'} ${timeLeft(expiresAt, now)}`;
}

export function timeLeft(expiresAt: string, now = Date.now()): string {
  const left = Date.parse(expiresAt) - now;
  const [unit, size] =
    UNITS.find(([, duration]) => Math.abs(left) >= duration) ?? UNITS[2];
  const amount = Math.max(1, Math.floor(Math.abs(left) / size));
  return relative.format(left > 0 ? amount : -amount, unit);
}
