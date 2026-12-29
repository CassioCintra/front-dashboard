import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import type { Flag } from '../../api/flags';
import type { Workspace } from '../../api/workspaces';
import { Drawer } from '../../components/Drawer';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { flagPath, workspacePath } from './paths';

interface Props {
  title: (flagName: string) => string;
  step?: boolean;
  centered?: boolean;
  children: (flag: Flag, workspace: Workspace) => ReactNode;
}

export function FlagDrawer({ title, step, centered, children }: Props) {
  const { workspace, flags } = useOpenWorkspace();
  const flagName = useParams().flagName!;
  const navigate = useNavigate();
  const flag = flags.find((candidate) => candidate.flagName === flagName);
  const back =
    step && flag
      ? flagPath(workspace.id, flagName)
      : workspacePath(workspace.id);
  return (
    <Drawer
      title={title(flagName)}
      centered={centered}
      onClose={() => void navigate(back)}
    >
      {flag ? children(flag, workspace) : <p>Essa flag não existe mais.</p>}
    </Drawer>
  );
}
