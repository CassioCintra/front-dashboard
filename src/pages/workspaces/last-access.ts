const MINUTE = 60_000;
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * MINUTE],
  ['month', 30 * 24 * 60 * MINUTE],
  ['week', 7 * 24 * 60 * MINUTE],
  ['day', 24 * 60 * MINUTE],
  ['hour', 60 * MINUTE],
  ['minute', MINUTE],
];
const relative = new Intl.RelativeTimeFormat('pt-BR');

export function describeLastAccess(
  accessedAt: string | null,
  now = Date.now(),
): string {
  if (!accessedAt) return 'nunca acessado';
  const elapsed = now - Date.parse(accessedAt);
  const unit = UNITS.find(([, duration]) => elapsed >= duration);
  if (!unit) return 'último acesso agora há pouco';
  const [name, duration] = unit;
  return `último acesso ${relative.format(-Math.floor(elapsed / duration), name)}`;
}
