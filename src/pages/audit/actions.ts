import type { AuditSource } from '../../api/audit';

export type Tone = 'added' | 'on' | 'changed' | 'removed';

export interface AuditAction {
  id: string;
  source: AuditSource;
  verb: string;
  name: string;
  tone: Tone;
}

export const TYPES: { id: string; source: AuditSource; name: string }[] = [
  { id: 'flags', source: 'FLAG_EVENT', name: 'Flags' },
  { id: 'invites', source: 'USER_INVITED', name: 'Convites' },
  { id: 'workspace', source: 'WORKSPACE_EVENT', name: 'Membros e aplicações' },
];

export const ACTIONS: AuditAction[] = [
  action('CREATED', 'FLAG_EVENT', 'Criou', 'Criou flag', 'added'),
  action('UPDATED', 'FLAG_EVENT', 'Editou', 'Editou flag', 'changed'),
  action('ENABLED', 'FLAG_EVENT', 'Ligou', 'Ligou flag', 'on'),
  action('DISABLED', 'FLAG_EVENT', 'Desligou', 'Desligou flag', 'removed'),
  action('DELETED', 'FLAG_EVENT', 'Apagou', 'Apagou flag', 'removed'),
  action('INVITED', 'USER_INVITED', 'Convidou', 'Enviou convite', 'added'),
  action('RESENT', 'USER_INVITED', 'Reenviou', 'Reenviou convite', 'changed'),
  action('REVOKED', 'USER_INVITED', 'Revogou', 'Revogou convite', 'removed'),
  action('ACCEPTED', 'USER_INVITED', 'Aceitou', 'Aceitou convite', 'on'),
  action(
    'MEMBER_ROLE_CHANGED',
    'WORKSPACE_EVENT',
    'Alterou',
    'Alterou papel de membro',
    'changed',
  ),
  action(
    'MEMBER_REMOVED',
    'WORKSPACE_EVENT',
    'Removeu',
    'Removeu membro',
    'removed',
  ),
  action(
    'APPLICATION_CREATED',
    'WORKSPACE_EVENT',
    'Criou',
    'Criou aplicação',
    'added',
  ),
  action(
    'APPLICATION_SECRET_RENEWED',
    'WORKSPACE_EVENT',
    'Renovou',
    'Renovou secret de aplicação',
    'changed',
  ),
  action(
    'APPLICATION_REVOKED',
    'WORKSPACE_EVENT',
    'Revogou',
    'Revogou aplicação',
    'removed',
  ),
  action(
    'WORKSPACE_CREATED',
    'WORKSPACE_EVENT',
    'Criou',
    'Criou o workspace',
    'added',
  ),
];

export function actionOf(id: string): AuditAction | undefined {
  return ACTIONS.find((known) => known.id === id);
}

function action(
  id: string,
  source: AuditSource,
  verb: string,
  name: string,
  tone: Tone,
): AuditAction {
  return { id, source, verb, name, tone };
}
