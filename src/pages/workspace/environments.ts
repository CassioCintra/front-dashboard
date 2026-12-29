export const ENVIRONMENTS = [
  {
    id: 'prod',
    name: 'production',
    label: 'PROD',
    color: 'var(--env-prod)',
    textColor: 'var(--env-prod-text)',
  },
  {
    id: 'staging',
    name: 'staging',
    label: 'STG',
    color: 'var(--env-staging)',
    textColor: 'var(--env-staging-text)',
  },
  {
    id: 'dev',
    name: 'development',
    label: 'DEV',
    color: 'var(--env-dev)',
    textColor: 'var(--env-dev-text)',
  },
] as const;

export type Environment = (typeof ENVIRONMENTS)[number];
