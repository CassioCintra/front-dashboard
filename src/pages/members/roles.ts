import type { Role } from '../../api/workspaces';

export const ROLES: { role: Role; plural: string; description: string }[] = [
  {
    role: 'ADMIN',
    plural: 'admins',
    description:
      'Gerencia membros, convites e aplicações, e altera as flags em todos os ambientes.',
  },
  {
    role: 'EDITOR',
    plural: 'editors',
    description: 'Cria, edita, liga e desliga flags em todos os ambientes.',
  },
  {
    role: 'VIEWER',
    plural: 'viewers',
    description: 'Só consulta as flags, os membros e a auditoria.',
  },
];
