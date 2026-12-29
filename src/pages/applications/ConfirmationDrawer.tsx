import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ButtonLink } from '../../components/Button';
import { Drawer } from '../../components/Drawer';
import { AccessForm } from '../../forms/AccessForm';
import { useOpenWorkspace } from '../workspace/workspace.route';
import { useApplications } from './applications.route';
import { applicationsPath } from './paths';

interface Props {
  title: (name: string) => string;
  submit: string;
  submitting: string;
  children: ReactNode;
}

export function ConfirmationDrawer({
  title,
  submit,
  submitting,
  children,
}: Props) {
  const { workspace } = useOpenWorkspace();
  const { applicationId } = useParams();
  const application = useApplications()?.find(({ id }) => id === applicationId);
  const navigate = useNavigate();
  const list = applicationsPath(workspace.id);
  return (
    <Drawer
      title={application ? title(application.name) : 'Aplicação não encontrada'}
      onClose={() => void navigate(list)}
    >
      {application ? (
        <>
          <p>{children}</p>
          <AccessForm danger submit={submit} submitting={submitting} />
          <ButtonLink variant="secondary" to={list}>
            Cancelar
          </ButtonLink>
        </>
      ) : (
        <p>Essa aplicação não existe mais.</p>
      )}
    </Drawer>
  );
}
