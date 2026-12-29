import { Outlet } from 'react-router';
import { ButtonLink } from '../../components/Button';
import { useOpenWorkspace } from '../workspace/workspace.route';
import cardStyles from '../settings/Card.module.css';
import { ApplicationRow } from './ApplicationRow';
import { useApplications } from './applications.route';
import { applicationsPath } from './paths';

export function ApplicationsPage() {
  const { workspace } = useOpenWorkspace();
  const applications = useApplications();
  return (
    <>
      <section className={cardStyles.card} aria-labelledby="applications-title">
        <header className={cardStyles.head}>
          <h2 id="applications-title">Aplicações</h2>
          <p>{describe(applications?.length)}</p>
        </header>
        {applications && (
          <div className={cardStyles.toolbar}>
            <ButtonLink compact to={`${applicationsPath(workspace.id)}/new`}>
              Nova aplicação
            </ButtonLink>
          </div>
        )}
        {applications && applications.length > 0 && (
          <ul className={cardStyles.list}>
            {applications.map((application) => (
              <ApplicationRow key={application.id} application={application} />
            ))}
          </ul>
        )}
        {applications?.length === 0 && (
          <p className={cardStyles.empty}>
            Nenhuma aplicação ainda. Crie uma para conectar um serviço às flags.
          </p>
        )}
      </section>
      {applications && <Outlet />}
    </>
  );
}

function describe(count: number | undefined): string {
  if (count === undefined) {
    return 'Só quem é ADMIN pode ver as aplicações. Peça a um ADMIN do workspace para mudar o seu papel.';
  }
  if (count === 0) {
    return 'Cada aplicação lê as flags deste workspace com a própria credencial.';
  }
  return count === 1
    ? '1 aplicação · lê as flags deste workspace com a própria credencial.'
    : `${count} aplicações · cada uma lê as flags deste workspace com a própria credencial.`;
}
