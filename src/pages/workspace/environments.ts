export const ENVIRONMENTS = [
  { id: 'prod', name: 'production', label: 'PROD', color: 'var(--env-prod)' },
  {
    id: 'staging',
    name: 'staging',
    label: 'STG',
    color: 'var(--env-staging)',
  },
  { id: 'dev', name: 'development', label: 'DEV', color: 'var(--env-dev)' },
] as const;

export type Environment = (typeof ENVIRONMENTS)[number];
