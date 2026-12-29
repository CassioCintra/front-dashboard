import type { AuditEvent } from '../../api/audit';

export interface AuditDay {
  name: string;
  events: AuditEvent[];
}

interface Target {
  name: string;
  detail: string;
  environment?: string;
}

export function targetOf(event: AuditEvent): Target {
  const { source, action, payload } = event;
  const name = event.resourceId ?? '—';
  if (source === 'FLAG_EVENT') {
    return {
      name,
      detail: joined('Flag', text(payload.serviceName)),
      environment: text(payload.environment),
    };
  }
  if (source === 'USER_INVITED') {
    const role = text(payload.role);
    return { name, detail: role ? `Convite como ${role}` : 'Convite' };
  }
  const details = (payload.details ?? {}) as Record<string, unknown>;
  const role = text(details.role);
  if (action === 'MEMBER_ROLE_CHANGED') {
    const previous = text(details.previousRole);
    return {
      name: text(details.memberName) ?? name,
      detail:
        previous && role
          ? `Membro · papel de ${previous} para ${role}`
          : 'Membro · papel alterado',
    };
  }
  if (action === 'MEMBER_REMOVED') {
    return {
      name: text(details.memberName) ?? name,
      detail: joined('Membro', role && `papel ${role}`),
    };
  }
  return {
    name: text(details.name) ?? name,
    detail: DETAILS[action] ?? '',
  };
}

const DETAILS: Record<string, string> = {
  APPLICATION_CREATED: 'Aplicação',
  APPLICATION_REVOKED: 'Aplicação',
  APPLICATION_SECRET_RENEWED: 'Secret da aplicação',
  WORKSPACE_CREATED: 'Workspace',
};

export function daysOf(events: AuditEvent[], now = new Date()): AuditDay[] {
  const days: AuditDay[] = [];
  for (const event of events) {
    const name = dayOf(new Date(event.occurredAt), now);
    const last = days.at(-1);
    if (last?.name === name) last.events.push(event);
    else days.push({ name, events: [event] });
  }
  return days;
}

function dayOf(date: Date, now: Date): string {
  if (sameDay(date, now)) return 'Hoje';
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  );
  if (sameDay(date, yesterday)) return 'Ontem';
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

function sameDay(one: Date, other: Date): boolean {
  return one.toDateString() === other.toDateString();
}

function joined(...parts: (string | undefined)[]): string {
  return parts.filter(Boolean).join(' · ');
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}
