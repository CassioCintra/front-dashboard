import type { RequestFailure } from '../api/http';

export interface Refusal {
  message: string;
}

export async function fieldsOf(
  request: Request,
): Promise<Record<string, string>> {
  return Object.fromEntries(await request.formData()) as Record<string, string>;
}

export function tooManyAttempts({ retryAfterSeconds }: RequestFailure): string {
  return retryAfterSeconds
    ? `Muitas tentativas. Tente de novo em ${retryAfterSeconds} s.`
    : 'Muitas tentativas. Tente de novo em instantes.';
}
