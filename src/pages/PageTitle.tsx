import { useEffect } from 'react';
import { Outlet, useMatches } from 'react-router';

export interface TitledHandle {
  title: string;
}

export function PageTitle() {
  const title = useMatches()
    .map(({ handle }) => (handle as TitledHandle | undefined)?.title)
    .findLast(Boolean);

  useEffect(() => {
    document.title = title ? `${title} · Switchboard` : 'Switchboard';
  }, [title]);

  return <Outlet />;
}
