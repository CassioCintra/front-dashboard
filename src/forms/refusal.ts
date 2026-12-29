import { hasStatus, type RequestFailure } from '../api/http';

const TRY_AGAIN =
  'Não foi possível concluir agora. Tente de novo em instantes.';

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

export async function refusalOf<Result>(
  act: () => Promise<Result>,
  reasons: Record<number, string>,
): Promise<Result | Refusal> {
  try {
    return await act();
  } catch (error) {
    if (error instanceof Response) throw error;
    const reason = Object.entries(reasons).find(([status]) =>
      hasStatus(error, Number(status)),
    );
    return { message: reason ? reason[1] : TRY_AGAIN };
  }
}
