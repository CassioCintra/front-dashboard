export function earliestExpiration(current?: string | null): string {
  const today = new Date().toLocaleDateString('sv-SE');
  return current && current < today ? current : today;
}
